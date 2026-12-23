    // ============================ DOM-Medien-Extraktion ====================
    // (nur als Fallback für statische Bilder, wenn die API nicht erreichbar ist)

    // HLS VOD herunterladen: Video- und AAC-Spur als fMP4-Fragmentstrom
    // in eine echte gemeinsame MP4-Datei zusammenführen, ohne große RAM-Blobs.
    function allowedVideoHost(host) {
        return host === 'video.twimg.com' || host === 'video.pscp.tv' ||
            host.endsWith('.video.pscp.tv');
    }
    function allowedImageUrl(url) {
        try {
            var u = new URL(url);
            return u.protocol === 'https:' && u.hostname === 'pbs.twimg.com' &&
                /^\/(?:media|card_img|amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb)\//.test(u.pathname);
        } catch (e) { return false; }
    }
    function isVideoPosterUrl(url) {
        try {
            var u = new URL(url);
            return u.protocol === 'https:' && u.hostname === 'pbs.twimg.com' &&
                /^\/(?:amplify_video_thumb|ext_tw_video_thumb)\//.test(u.pathname);
        } catch (e) { return false; }
    }
    function downloadableImageUrl(url) {
        try {
            var u = new URL(url);
            return u.protocol === 'https:' && u.hostname === 'pbs.twimg.com' &&
                /^\/(?:media|card_img)\//.test(u.pathname);
        } catch (e) { return false; }
    }
    function responseHeader(headers, name) {
        var match = new RegExp('(?:^|\\r?\\n)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
            ':\\s*([^\\r\\n]+)', 'i').exec(headers || '');
        return match ? match[1].trim() : '';
    }
    function assertFullHttpResponse(status, headers, label) {
        if (status !== 200) throw new Error(label + ' HTTP ' + status +
            (status === 206 ? ' (unerwartete Teilantwort)' : ''));
        if (responseHeader(headers, 'content-range')) throw new Error(label + ': unerwartete Teilantwort');
    }
    function assertResponseSize(headers, actual, limit, label) {
        var declared = Number(responseHeader(headers, 'content-length'));
        if (isFinite(declared) && declared > limit) throw new Error(label + ': Antwort zu groß');
        if (actual > limit) throw new Error(label + ': Antwort zu groß');
        if (declared > 0 && actual !== declared) throw new Error(label + ': unvollständige Antwort');
    }
    function assertMediaContentType(headers, url) {
        var type = responseHeader(headers, 'content-type').split(';')[0].trim().toLowerCase();
        if (!type) return;
        var valid = allowedImageUrl(url) ? (/^image\//.test(type) || type === 'application/octet-stream') :
            (type === 'video/mp4' || type === 'application/mp4' || type === 'application/octet-stream');
        if (!valid) throw new Error('Download: unzulässiger Inhaltstyp ' + type);
    }
    function assertMediaPrefix(bytes, url) {
        if (!bytes || bytes.length < 12) throw new Error('Download: unplausibler Medieninhalt');
        if (allowedImageUrl(url)) {
            var jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
            var png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
                bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
            var gif = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38 &&
                (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61;
            var webp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
                bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
            if (!jpeg && !png && !gif && !webp) throw new Error('Download: ungültige Bildsignatur');
            return;
        }
        var declared = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
        var type = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
        if (type !== 'ftyp' || declared < 8) throw new Error('Download: ungültige MP4-Signatur');
    }
