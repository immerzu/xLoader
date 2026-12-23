    function hlsUrl(url) {
        try {
            var u = new URL(url);
            return u.protocol === 'https:' && allowedVideoHost(u.hostname) && /\.m3u8$/i.test(u.pathname);
        } catch (e) { return false; }
    }

    function mp4Boxes(bytes, start, end) {
        start = start || 0;
        end = end == null ? bytes.length : end;
        var found = [], view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        while (start + 8 <= end) {
            var size = view.getUint32(start), header = 8;
            if (size === 1) {
                if (start + 16 > end) throw new Error('MP4: ungültige Boxgröße');
                size = view.getUint32(start + 8) * 4294967296 + view.getUint32(start + 12);
                header = 16;
            }
            if (size === 0) size = end - start;
            if (size < header || start + size > end) throw new Error('MP4: beschädigtes Fragment');
            found.push({ start: start, end: start + size, head: header,
                type: String.fromCharCode.apply(null, Array.from(bytes.slice(start + 4, start + 8))) });
            start += size;
        }
        if (start !== end) throw new Error('MP4: überzählige Bytes');
        return found;
    }
    function mp4First(bytes, type, start, end) {
        return mp4Boxes(bytes, start, end).find(function (b) { return b.type === type; });
    }
    function mp4Children(bytes, b) { return mp4Boxes(bytes, b.start + b.head, b.end); }
    function mp4Path(bytes, types) {
        var b = { start: 0, end: bytes.length, head: 0 };
        for (var i = 0; i < types.length; i++) {
            b = mp4First(bytes, types[i], b.start + b.head, b.end);
            if (!b) throw new Error('MP4: fehlende ' + types[i] + '-Box');
        }
        return b;
    }
    function mp4Piece(bytes, b) { return bytes.slice(b.start, b.end); }
    function mp4Concat(parts) {
        var length = 0;
        for (var i = 0; i < parts.length; i++) length += parts[i].length;
        var out = new Uint8Array(length), offset = 0;
        for (var j = 0; j < parts.length; j++) { out.set(parts[j], offset); offset += parts[j].length; }
        return out;
    }
    function mp4Box(type, payload) {
        var out = new Uint8Array(payload.length + 8), view = new DataView(out.buffer);
        view.setUint32(0, out.length);
        for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
        out.set(payload, 8);
        return out;
    }
    function mp4GetId(bytes, b, offset) {
        return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(b.start + offset);
    }
    function mp4SetId(bytes, b, offset, id) {
        new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).setUint32(b.start + offset, id);
    }
    function mp4TrackId(bytes, trak) {
        var tkhd = mp4First(bytes, 'tkhd', trak.start + trak.head, trak.end);
        if (!tkhd) throw new Error('HLS: Trackheader fehlt');
        var offset = bytes[tkhd.start + 8] === 1 ? 28 : 20;
        var id = mp4GetId(bytes, tkhd, offset);
        if (!id) throw new Error('HLS: ungültige Track-ID');
        return id;
    }
    function mp4ValidateInit(bytes) {
        var ftyp = mp4First(bytes, 'ftyp'), moov = mp4First(bytes, 'moov');
        if (!ftyp || !moov) throw new Error('HLS: ungültige MP4-Initialisierung');
        var children = mp4Children(bytes, moov);
        var tracks = children.filter(function (b) { return b.type === 'trak'; });
        var mvex = children.find(function (b) { return b.type === 'mvex'; });
        if (!tracks.length || !mvex) throw new Error('HLS: Initialisierung ohne Track/mvex');
        var ids = tracks.map(function (t) { return mp4TrackId(bytes, t); });
        if (new Set(ids).size !== ids.length) throw new Error('HLS: doppelte Track-ID');
        var trexIds = mp4Children(bytes, mvex).filter(function (b) { return b.type === 'trex'; })
            .map(function (b) { return mp4GetId(bytes, b, 12); });
        if (!ids.every(function (id) { return trexIds.indexOf(id) !== -1; }))
            throw new Error('HLS: Track ohne TREX');
        return ids;
    }
    function mp4ValidateFragment(bytes, allowedIds) {
        var boxes = mp4Boxes(bytes);
        var moofs = boxes.filter(function (b) { return b.type === 'moof'; });
        var mdats = boxes.filter(function (b) { return b.type === 'mdat'; });
        // X-Web packt bei Keyframe-Wechseln mehrere moof/mdat-Paare in EIN
        // Segment (z. B. styp + moof + mdat + moof + mdat). Ein Segment braucht
        // mindestens ein Paar; jedes moof braucht ein mdat.
        if (!moofs.length || !mdats.length || mdats.length < moofs.length ||
            !mdats.some(function (b) { return b.end - b.start > b.head; }))
            throw new Error('HLS: unvollständiges MP4-Medienfragment');
        var mediaBytes = mdats.reduce(function (sum, b) { return sum + b.end - b.start - b.head; }, 0);
        var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        var sampleCount = 0, decodeTimes = [];
        moofs.forEach(function (moof) {
            var trafs = mp4Children(bytes, moof).filter(function (b) { return b.type === 'traf'; });
            if (!trafs.length) throw new Error('HLS: Fragment ohne Track');
            trafs.forEach(function (traf) {
                var parts = mp4Children(bytes, traf);
                var tfhd = parts.find(function (b) { return b.type === 'tfhd'; });
                var tfdt = parts.find(function (b) { return b.type === 'tfdt'; });
                var truns = parts.filter(function (b) { return b.type === 'trun'; });
                if (!tfhd || !tfdt || !truns.length) throw new Error('HLS: Fragment ohne tfhd/tfdt/trun');
                var id = mp4GetId(bytes, tfhd, 12);
                if (allowedIds.indexOf(id) === -1) throw new Error('HLS: unbekannte Fragment-Track-ID');
                var version = bytes[tfdt.start + 8];
                var time = version === 1 ? view.getUint32(tfdt.start + 12) * 4294967296 +
                    view.getUint32(tfdt.start + 16) : view.getUint32(tfdt.start + 12);
                if (!Number.isSafeInteger(time) || time < 0) throw new Error('HLS: ungültige Fragmentzeit');
                decodeTimes.push(time);
                truns.forEach(function (trun) {
                    var count = view.getUint32(trun.start + 12);
                    if (!count) throw new Error('HLS: Fragment ohne Samples');
                    sampleCount += count;
                });
            });
        });
        if (!sampleCount) throw new Error('HLS: Fragment ohne Samples');
        if (sampleCount > mediaBytes) throw new Error('HLS: Sampleanzahl passt nicht zu den Mediendaten');
        return { decodeTime: Math.min.apply(null, decodeTimes), samples: sampleCount };
    }
    function validateTsSegment(bytes) {
        if (bytes.length < 188 || bytes.length % 188 !== 0) throw new Error('HLS: ungültiges MPEG-TS-Segment');
        var hasPayload = false;
        for (var i = 0; i < bytes.length; i += 188) {
            if (bytes[i] !== 0x47 || (bytes[i + 1] & 0x80)) throw new Error('HLS: ungültiges MPEG-TS-Segment');
            var pid = ((bytes[i + 1] & 0x1f) << 8) | bytes[i + 2];
            var control = (bytes[i + 3] >> 4) & 3;
            if (!control) throw new Error('HLS: ungültiges MPEG-TS-Paket');
            if (pid !== 0x1fff && (control & 1)) hasPayload = true;
        }
        if (!hasPayload) throw new Error('HLS: TS-Segment ohne Nutzdaten');
    }
    function mp4CombinedInit(videoInit, audioInit) {
        // X liefert oft zwei einzelne MP4-Tracks. Die Boxen der Audio-Spur
        // werden mit eigener Track-ID in den gemeinsamen moov übernommen.
        var vMoov = mp4Path(videoInit, ['moov']);
        var aMoov = mp4Path(audioInit, ['moov']);
        var vTracks = mp4Children(videoInit, vMoov).filter(function (b) { return b.type === 'trak'; });
        var aTracks = mp4Children(audioInit, aMoov).filter(function (b) { return b.type === 'trak'; });
        if (vTracks.length !== 1 || aTracks.length !== 1) throw new Error('HLS: unerwartete Track-Anzahl');
        var videoTkhd = mp4Path(videoInit, ['moov', 'trak', 'tkhd']);
        var audioTkhd = mp4Path(audioInit, ['moov', 'trak', 'tkhd']);
        var trackOffset = function (bytes, b) { return bytes[b.start + 8] === 1 ? 28 : 20; };
        var videoId = mp4GetId(videoInit, videoTkhd, trackOffset(videoInit, videoTkhd));
        var audioId = mp4GetId(audioInit, audioTkhd, trackOffset(audioInit, audioTkhd));
        var newAudioId = videoId === 1 ? 2 : 1;
        var audioTrack = mp4Piece(audioInit, aTracks[0]);
        var tkh = mp4First(audioTrack, 'tkhd', 8, audioTrack.length);
        if (!tkh) throw new Error('HLS: Audio-Trackheader fehlt');
        mp4SetId(audioTrack, tkh, trackOffset(audioTrack, tkh), newAudioId);
        var videoMvex = mp4Path(videoInit, ['moov', 'mvex']);
        var audioMvex = mp4Path(audioInit, ['moov', 'mvex']);
        var aTrex = mp4Children(audioInit, audioMvex).find(function (b) { return b.type === 'trex'; });
        if (!aTrex) throw new Error('HLS: Audio-TREX fehlt');
        var audioTrex = mp4Piece(audioInit, aTrex);
        mp4SetId(audioTrex, { start: 0 }, 12, newAudioId);
        var mvexParts = mp4Children(videoInit, videoMvex).map(function (b) { return mp4Piece(videoInit, b); });
        mvexParts.push(audioTrex);
        var newMvex = mp4Box('mvex', mp4Concat(mvexParts));
        var moovParts = [];
        mp4Children(videoInit, vMoov).forEach(function (b) {
            moovParts.push(b.type === 'mvex' ? newMvex : mp4Piece(videoInit, b));
            if (b.type === 'trak') moovParts.push(audioTrack);
        });
        var ftyp = mp4First(videoInit, 'ftyp');
        if (!ftyp) throw new Error('HLS: ftyp fehlt');
        return { init: mp4Concat([mp4Piece(videoInit, ftyp), mp4Box('moov', mp4Concat(moovParts))]),
            originalAudioId: audioId, newAudioId: newAudioId };
    }
    function mp4AudioFragment(bytes, originalId, newId) {
        var out = bytes.slice();
        mp4Boxes(out).forEach(function (box) {
            if (box.type !== 'moof') return;
            mp4Children(out, box).forEach(function (traf) {
                if (traf.type !== 'traf') return;
                mp4Children(out, traf).forEach(function (tfhd) {
                    if (tfhd.type === 'tfhd') {
                        if (mp4GetId(out, tfhd, 12) !== originalId) throw new Error('HLS: unbekannte Audio-Track-ID');
                        mp4SetId(out, tfhd, 12, newId);
                    }
                });
            });
        });
        return out;
    }
    function hlsAttributes(value) {
        var result = {}, re = /([A-Z0-9-]+)=("[^"]*"|[^,]*)/g, m;
        while ((m = re.exec(value))) result[m[1]] = m[2].charAt(0) === '"' ? m[2].slice(1, -1) : m[2];
        return result;
    }
    function hlsPlaylist(text, baseUrl) {
        if (typeof text !== 'string' || text.length > CONFIG.maxHlsManifestBytes)
            throw new Error('HLS: Playlist zu groß');
        if (!/^#EXTM3U(?:\s|$)/.test(text)) throw new Error('HLS: ungültige Playlist');
        var lines = text.replace(/\r/g, '').split('\n').map(function (s) { return s.trim(); });
        var variants = [], audio = [], entries = [], initUrl = null, endlist = false;
        var pendingInf = null, duration = 0, discontinuities = 0, gapPending = false;
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (!line) continue;
            if (line.indexOf('#EXT-X-STREAM-INF:') === 0) {
                var attr = hlsAttributes(line.slice(18));
                var candidate = lines[++i];
                if (!candidate || candidate.charAt(0) === '#') throw new Error('HLS: ungültige Variant-Playlist');
                variants.push({ url: new URL(candidate, baseUrl).href, attr: attr });
            } else if (line.indexOf('#EXT-X-MEDIA:') === 0) {
                var at = hlsAttributes(line.slice(13));
                if (at.TYPE === 'AUDIO' && at.URI) audio.push({ url: new URL(at.URI, baseUrl).href, attr: at });
            } else if (line.indexOf('#EXT-X-MAP:') === 0) {
                var ma = hlsAttributes(line.slice(11));
                if (!ma.URI || ma.BYTERANGE) throw new Error('HLS: nicht unterstütztes EXT-X-MAP');
                var nextInit = new URL(ma.URI, baseUrl).href;
                if (initUrl && initUrl !== nextInit) throw new Error('HLS: EXT-X-MAP-Wechsel nicht unterstützt');
                initUrl = nextInit;
            } else if (line.indexOf('#EXTINF:') === 0) {
                pendingInf = Number(line.slice(8).split(',')[0]);
                if (!isFinite(pendingInf) || pendingInf <= 0) throw new Error('HLS: ungültige Segmentdauer');
            } else if (line.indexOf('#EXT-X-KEY:') === 0 && !/METHOD=NONE(?:,|$)/.test(line)) {
                throw new Error('HLS: verschlüsselter Stream nicht unterstützt');
            } else if (line.indexOf('#EXT-X-BYTERANGE:') === 0) {
                throw new Error('HLS: Byte-Range nicht unterstuetzt');
            } else if (line.indexOf('#EXT-X-DISCONTINUITY') === 0) {
                discontinuities++;
            } else if (line === '#EXT-X-GAP') {
                gapPending = true;
            } else if (line === '#EXT-X-ENDLIST') {
                endlist = true;
            } else if (line.charAt(0) !== '#' && pendingInf !== null) {
                if (gapPending) throw new Error('HLS: Playlist enthält eine Medienlücke');
                entries.push({ url: new URL(line, baseUrl).href, time: duration, duration: pendingInf });
                duration += pendingInf;
                pendingInf = null;
                gapPending = false;
            }
        }
        if (pendingInf !== null || gapPending) throw new Error('HLS: unvollständiger Playlist-Eintrag');
        return { variants: variants, audio: audio, initUrl: initUrl, segments: entries, endlist: endlist, discontinuities: discontinuities };
    }
    // GM_xmlhttpRequest läuft im Tampermonkey-Hintergrund. Für Broadcast-
    // CDNs kann die Browser-Seite einen anderen, funktionierenden Netzpfad
    // besitzen. Nach einem erfolgreichen Browser-Fallback diesen bevorzugen.
    var hlsPreferBrowserFetch = false;
