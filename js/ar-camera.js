(() => {
    const button = document.getElementById('switch-camera');
    const status = document.getElementById('camera-switch-status');
    const scene = document.querySelector('a-scene');
    const marker = document.getElementById('hiro-marker');
    const media = navigator.mediaDevices;
    const say = message => { status.textContent = message; };
    let changingStream = false;
    const apparatus = marker.firstElementChild;

    marker.addEventListener('markerFound', event => {
        if (changingStream) event.stopImmediatePropagation();
        else if (apparatus?.object3D) apparatus.object3D.visible = true;
    }, true);

    // Keep AR.js's existing video element, renderer, and calibration session.
    button.addEventListener('click', async () => {
        const session = scene.systems?.arjs?._arSession;
        const source = session?.arSource;
        const video = source?.domElement;
        const active = video?.srcObject?.getVideoTracks()[0];
        if (!active || !source.ready || !media) {
            say('Start the camera before switching.');
            return;
        }
        button.disabled = true;
        let replacement;
        let previousSettings;
        const open = constraints => media.getUserMedia({
            audio: false,
            video: {
                width: { ideal: source.parameters.sourceWidth },
                height: { ideal: source.parameters.sourceHeight },
                ...constraints
            }
        });
        const stop = stream => stream?.getTracks().forEach(track => track.stop());

        try {
            previousSettings = active.getSettings();
            const devices = (await media.enumerateDevices()).filter(device => device.kind === 'videoinput');
            if (devices.length < 2) {
                say('No second camera is available.');
                return;
            }
            const currentIndex = devices.findIndex(device => device.deviceId === previousSettings.deviceId);
            const next = currentIndex >= 0 ? devices[(currentIndex + 1) % devices.length] : null;
            const facingMode = previousSettings.facingMode === 'user' ? 'environment' : 'user';
            say('Switching camera…');
            changingStream = true;
            if (apparatus?.object3D) apparatus.object3D.visible = false;
            source.ready = false;
            marker.object3D.visible = false;
            marker.dispatchEvent(new Event('markerLost'));
            stop(video.srcObject);
            if (previousSettings.facingMode) {
                try {
                    replacement = await open({ facingMode: { exact: facingMode } });
                } catch (error) {
                    if (!next?.deviceId) throw error;
                }
            }
            replacement ??= await open(next?.deviceId ? { deviceId: { exact: next.deviceId } } : { facingMode: { exact: facingMode } });
            video.srcObject = replacement;
            await video.play();
            marker.object3D.visible = false;
            session.onResize();
            source.ready = true;
            say('Camera switched. Point it at the Hiro marker.');
        } catch {
            if (source.ready) {
                say('Could not list cameras.');
                return;
            }
            stop(replacement);
            try {
                const previousId = previousSettings?.deviceId;
                video.srcObject = await open(previousId ? { deviceId: { exact: previousId } } : {});
                await video.play();
                marker.object3D.visible = false;
                session.onResize();
                source.ready = true;
                say('Could not switch cameras. Restored the previous camera.');
            } catch {
                stop(video.srcObject);
                say('Camera unavailable. Reload this page to reconnect.');
            }
        } finally {
            changingStream = false;
            button.disabled = false;
        }
    });
})();
