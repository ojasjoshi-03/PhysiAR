
        // --- 1. Global Hoisted States ---
        let tutorialActive = false;
        let tutorialStep = 0;
        let activeMission = null;
        let missionMaxSpeedReached = 0;
        let mission3SlideState = 'idle'; // 'idle', 'sliding', 'stopped'
        let mission3Timer = 0;           // Timer in seconds
        let mission3StartTime = 0;       // Timestamp when sliding began
        let missionCompletedStatus = false;
        let showRuler = true;
        let isPaused = false;
        let activeObject = null;
        let deleteTargetObject = null; // Holds the currently selected object targeted for deletion via right-click
        let speedHistory = Array(100).fill(0);
        let tensionHistory = Array(100).fill(0); // Hooke's Law specialized plot trace
        let stretchHistory = Array(100).fill(0); // Hooke's Law specialized stretch trace
        let bounds = null; // Defined dynamically in resizeCanvas
        let contextTargetBody = null; // Stores body designated for right-click deletion
        let currentLang = 'en'; // Global translation language tracker

        // --- NOUVELLES VARIABLES EXCLUSIVES DE L'ÉLECTRICITÉ ---
        let elecComponents = [];
        let elecWires = [];
        let currentAnimationOffset = 0;
        let currentAnimationRunning = false;
        let elecJunctions = [];
        let selectedNode = null;
        let currentWirePoints = []; // Tableau temporaire stockant les coudes du fil en cours de dessin
        let currentMousePos = { x: 0, y: 0 }; // Position absolue de la souris dans le repère de l'espace de travail
        let isWireDrawing = false; // Est-ce qu'on est en train d'étirer le câble dynamiquement ?

        // Fountain ink pigments
        const inkColors = [
            { fill: 'rgba(37, 99, 235, 0.15)', stroke: '#2563eb' }, // Blue Fountain Ink
            { fill: 'rgba(220, 38, 38, 0.15)', stroke: '#dc2626' }, // Red Correction Ink
            { fill: 'rgba(71, 85, 105, 0.15)', stroke: '#475569' }, // Pencil graphite
            { fill: 'rgba(22, 163, 74, 0.15)', stroke: '#16a34a' }  // Green Lab Marker
        ];

        const translations = {
            en: {
                navSet: "Settings", navBox: "Mass Block", navBall: "Sphere", navRamp: "Inclined Plane", navSpring: "Spring Mass", navTwoForces: "Two-Force Plate", navClear: "Clear Workspace", navMoment: "Moment Plate",
                navThreeForces: "Three-Force Equil.",
                navTools: "Experiments",
                toggle: "Français", titleSet: "Laboratory Parameters", subSet: "Adjust physics constants and environment options",
                grav: "Gravity", rest: "Restitution (Bounciness)", fric: "Friction", angle: "Ramp Angle", close: "Apply & Return to Lab",
                graph: "Real-time Speed (m/s)", graphHooke: "Hooke's Law (Tension vs Stretch)", legGrav: "Gravity (P)", legReact: "Reaction (R)", legVel: "Velocity (V)", legTension: "Tension (T)",
                showRuler: "Show Ground Ruler",
                titleSetLabel: "Laboratory Parameters", subSetLabel: "Adjust physics constants and environment options",
                lblClose: "Apply & Return to Lab",
                tutorialPrev: "Prev", tutorialNext: "Next", tutorialFinish: "Finish",
                tutCompTitle: "You did it! Tutorial complete! 🎉", 
                tutCompSub: "Awesome! Ready to tackle your very first physics challenge?",
                lblExploreBtn: "Just exploring!", 
                lblGoMissions: "Bring it on!",
                lblHomeworkTitle: "🎯 Fun Physics Challenges!", 
                lblHomeworkSub: "Pick a challenge and show off your physics skills:",
                lblM1Title: "🎯 Challenge 1: The 5-Meter Mark", 
                lblM1Desc: "Drag a block so it lands right on the 5-meter line!",
                lblM2Title: "🎯 Challenge 2: Speed Run!", 
                lblM2Desc: "Get a block moving super fast—at least 10 m/s!",
                lblM3Title: "🎯 Challenge 3: Stop on a Dime", 
                lblM3Desc: "Tweak the friction and ramp angle so your block takes exactly 3 seconds to slide to a stop!",
                lblM1Btn: "Start", lblM2Btn: "Start", lblM3Btn: "Start", lblCloseHomework: "Close",
                lblActiveMissionHead: "🎯 Active Challenge!",
                lblAbandonBtn: "Give Up", 
                lblScholasticTools: "Academic Homework Exercises:",
                lblRestartTutBtn: "🔄 Restart Tutorial", lblStartMissionsBtn: "Homework Missions",
                lblResetSettingsBtn: "Reset Settings",
                lblDeleteObj: "Delete Object",
                
                mission1Text: "Place your block exactly on the 5-meter mark (5m) on the ground scale ruler.",
                mission2Text: "Make the block slide, drop or fly fast enough to reach exactly 10.00 m/s velocity magnitude.",
                mission3Text: "Reduce the friction level and adjust gravity so the sliding block takes exactly 3 seconds to come to a stop.",
                
                m1Status: "Current position: {val}m / Goal: 5.00m",
                m2Status: "Top Speed: {val} m/s / Goal: 10.00 m/s",
                m3Status: "Status: {state} | Stop Timer: {val}s / Goal: 3.00s",
                m3NotStarted: "Static", m3Sliding: "Sliding...", m3Ended: "Stopped",
                lblStartBtn: "Sure, let's go!",
                lblSkipBtn: "Nah, skip it"
            },
            fr: {
                navSet: "Configuration", navBox: "Bloc de Masse", navBall: "Sphère", navRamp: "Plan Incliné", navSpring: "Masse-Ressort", navTwoForces: "Solide à 2 Forces", navClear: "Effacer l'Espace", navMoment: "Plaque des Moments",
                navThreeForces: "Équilibre à 3 Forces",
                navTools: "Expériences",
                toggle: "English", titleSet: "Paramètres du Laboratoire", subSet: "Ajuster les constantes physiques de l'environnement",
                grav: "Gravité", rest: "Restitution (Rebond)", fric: "Friction (Frottement)", angle: "Angle du Plan", close: "Appliquer & Retourner",
                graph: "Vitesse en Temps Réel (m/s)", graphHooke: "Loi de Hooke (Tension vs Allongement)", legGrav: "Poids (P)", legReact: "Réaction (R)", legVel: "Vitesse (V)", legTension: "Tension (T)",
                showRuler: "Afficher la règle au sol",
                lblClose: "Appliquer & Retourner",
                tutorialPrev: "Préc.", tutorialNext: "Suivant", tutorialFinish: "Terminer",
                tutCompTitle: "Tu as réussi ! Tuto terminé ! 🎉", 
                tutCompSub: "Prêt à relever ton tout premier défi de physique ?",
                lblExploreBtn: "Juste explorer !", 
                lblGoMissions: "C'est parti !",
                lblHomeworkTitle: "🎯 Défis de Physique Amusants !", 
                lblHomeworkSub: "Choisis un défi et montre-nous tes talents en physique :",
                lblM1Title: "🎯 Mission 1 : Le repère des 5 Mètres", 
                lblM1Desc: "Fais glisser un bloc pour qu'il s'arrête pile sur la ligne des 5 mètres !",
                lblM2Title: "🎯 Mission 2 : Course de vitesse !", 
                lblM2Desc: "Fais filer un bloc super vite — au moins 10 m/s !",
                lblM3Title: "🎯 Mission 3 : Freinage contrôlé", 
                lblM3Desc: "Ajustez les frottements et la gravité pour que ton bloc mette de façon stable 3 secondes à s'arrêter !",
                lblM1Btn: "Lancer", lblM2Btn: "Lancer", lblM3Btn: "Lancer", lblCloseHomework: "Femer",
                lblActiveMissionHead: "🎯 Active Challenge!",
                lblAbandonBtn: "Abandonner", 
                lblScholasticTools: "Exercices de devoirs académiques :",
                lblRestartTutBtn: "🔄 Refaire le Tutoriel", lblStartMissionsBtn: "Devoirs de Physique",
                lblResetSettingsBtn: "Réinitialiser",
                lblDeleteObj: "Supprimer l'objet",
                lblMainMenuTitle: "CAHIER DE LABORATOIRE",
                lblMainMenuSub: "Sciences Physiques & Expérimentales",
                lblMenuPhysique: "I. Physique (Physique)",
                lblMenuChimie: "II. Chimie (Chemistry)",
                lblMenuElec: "III. Électricité (Electricity)",
                lblEmptyTitle: "📝 Section Vide",
                lblEmptyDesc: "Cette division du cahier de laboratoire est vide pour le moment. Nous la construirons dans une prochaine leçon !",
                lblPausedTitle: "Simulation en Pause",
                lblPausedDesc: "La chronologie physique is actuellement figée.",
                lblResumeBtn: "Reprendre la simulation",
                lblReturnMenuBtn: "Retour à la page d'accueil",
                
                mission1Text: "Fais glisser un bloc pour qu'il s'arrête pile sur la ligne des 5 mètres !",
                mission2Text: "Fais filer un bloc super vite — au moins 10 m/s !",
                mission3Text: "Ajustez les frottements et la gravité pour que ton bloc mette de façon stable 3 secondes à s'arrêter !",
                
                m1Status: "Position : {val}m / Cible : 5.00m",
                m2Status: "Vitesse max : {val} m/s / Cible : 10.00 m/s",
                m3Status: "Statut : {state} | Chrono : {val}s / Cible : 3.00s",
                m3NotStarted: "Statique", m3Sliding: "Glissement...", m3Ended: "Arrêté",
                lblStartBtn: "Carrément, c'est parti !",
                lblSkipBtn: "Plus tard, merci !"
            }
        };

        const tutorialConfig = {
            en: [
                { header: "Welcome!", text: "Welcome to PhysicsLab! Let's start the interactive tutorial.", align: "center", target: null },
                { header: "Step 1", text: "Click Mass Block to create your first object.", align: "bottom", target: "btn-spawn-box" },
                { header: "Step 2", text: "Click anywhere on the workspace to place the block.", align: "center", target: "canvas-container" },
                { header: "Step 3", text: "Open the Settings panel.", align: "bottom", target: "btn-settings" },
                { header: "Step 4", text: "Set the default Block Mass slider to exactly 2.0 kg.", align: "left", target: "control-group-mass" },
                { header: "Step 5", text: "Press Play to start the simulation timeline.", align: "bottom", target: "btn-play-pause" },
                { header: "Step 6", text: "Observe the dynamic vectors. The green arrow represents gravity force (P).", align: "center", target: "canvas-container" },
                { header: "Step 7", text: "The red arrow represents the normal support reaction force (R).", align: "center", target: "canvas-container" },
                { header: "Step 8", text: "Watch how the velocity vector updates in real time on this graph sheet.", align: "left", target: "graph-overlay" },
                { header: "Step 9", text: "Try changing the gravity levels. Choose Mars, Moon, or Earth preset buttons.", align: "left", target: "gravity-presets-group" },
                { header: "Step 10", text: "Spawning inclined plane layout. Click Inclined Plane button.", align: "bottom", target: "btn-spawn-ramp" },
                { header: "Step 11", text: "Drag the newly placed block onto the inclined plane with your mouse.", align: "center", canvas: "canvas-container" },
                { header: "Step 12", text: "Observe how force vector lines change automatically when interacting with the plane.", align: "center", canvas: "canvas-container" },
                { header: "Step 13", text: "Inside Settings, change the ramp angle slider to 45°.", align: "left", target: "control-group-angle" },
                { header: "Step 14", text: "Adjust the friction slider to enable slide friction resistance.", align: "left", target: "control-group-friction" },
                { header: "Step 15", text: "Congratulations! You have completed your first experiment. Ready to explore the laboratory!", align: "center", target: null }
            ],
            fr: [
                { header: "Bienvenue !", text: "Bienvenue sur PhysicsLab ! Commençons le tutoriel interactif.", align: "center", target: null },
                { header: "Étape 1", text: "Cliquez sur Bloc de Masse pour créer votre premier objet.", align: "bottom", target: "btn-spawn-box" },
                { header: "Étape 2", text: "Cliquez n'importe ou sur l'espace de travail pour placer le bloc.", align: "center", target: "canvas-container" },
                { header: "Étape 3", text: "Ouvrez le panneau de Configuration.", align: "bottom", target: "btn-settings" },
                { header: "Étape 4", text: "Réglez la masse du bloc sur 2.0 kg dans les paramètres.", align: "left", target: "control-group-mass" },
                { header: "Étape 5", text: "Appuyez sur Lecture pour démarrer le chronomètre physique.", align: "bottom", target: "btn-play-pause" },
                { header: "Étape 6", text: "La flèche verte représente la force de Gravité (le Poids P).", align: "center", target: "canvas-container" },
                { header: "Étape 7", text: "La flèche rouge représente la Réaction Normale du support (R).", align: "center", target: "canvas-container" },
                { header: "Observez l'évolution en temps réel sur la feuille graphique.", align: "left", target: "graph-overlay" },
                { header: "Étape 9", text: "Essayez de changer les nıveis de gravité via les boutons prédéfinis Mars, Lune, ou Terre.", align: "left", target: "gravity-presets-group" },
                { header: "Étape 10", text: "Cliquez sur Plan Incliné pour ajouter une rampe.", align: "bottom", target: "btn-spawn-ramp" },
                { header: "Étape 11", text: "Faites glisser le bloc sur la rampe avec la souris.", align: "center", canvas: "canvas-container" },
                { header: "Notez l'inclinaison dynamique des flèches directionnelles de forces.", align: "center", canvas: "canvas-container" },
                { header: "Étape 13", text: "Réglez l'angle d'inclinaison à 45°.", align: "left", target: "control-group-angle" },
                { header: "Étape 14", text: "Activez les frottements (friction) avec le curseur.", align: "left", target: "control-group-friction" },
                { header: "Félicitations !", text: "Félicitations ! Vous avez terminé votre première expérience sur PhysicsLab !", align: "center", target: null }
            ]
        };

        const domElements = {
            get exactSpeed() { return document.getElementById('val-exact-speed'); },
            get gravVal() { return document.getElementById('val-grav'); },
            get restVal() { return document.getElementById('val-rest'); },
            get fricVal() { return document.getElementById('val-fric'); },
            get angleVal() { return document.getElementById('val-angle'); },
            get massVal() { return document.getElementById('val-mass'); },
            get springKVal() { return document.getElementById('val-spring-k'); },
            get showRulerCheckbox() { return document.getElementById('param-show-ruler'); },
            
            get sliderGrav() { return document.getElementById('param-grav'); },
            get sliderRest() { return document.getElementById('param-rest'); },
            get sliderFric() { return document.getElementById('param-fric'); },
            get sliderAngle() { return document.getElementById('param-angle'); },
            get sliderMass() { return document.getElementById('param-mass'); },
            get sliderSpringK() { return document.getElementById('param-spring-k'); },
            
            get contextMenu() { return document.getElementById('custom-context-menu'); },
            get lblDeleteObj() { return document.getElementById('lbl-delete-obj'); },
            get btnTutPrev() { return document.getElementById('btn-tut-prev'); },
            get btnTutNext() { return document.getElementById('btn-tut-next'); },
            get langToggle() { return document.getElementById('lang-toggle'); }
        };

        // --- 2. High-Quality Web Audio Synthesis Engine (Dynamic Sound Generation) ---
        const AudioSys = {
            ctx: null,
            muted: false,
            init() {
                if (!this.ctx) {
                    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
                }
                if (this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
            },
            // Soft desk tap / mechanical button slide click
            playTick(frequency = 800, duration = 0.04, type = 'sine') {
                if (this.muted) return;
                try {
                    this.init();
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = type;
                    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + duration);
                    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start();
                    osc.stop(this.ctx.currentTime + duration);
                } catch(e) {}
            },
            // Wooden block collision / desk drop thud noise
            playImpact(speed) {
                if (this.muted) return;
                try {
                    this.init();
                    const volume = Math.min(0.2, speed * 0.035);
                    if (volume < 0.01) return;
                    
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.14);
                    
                    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
                    
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    
                    osc.start();
                    osc.stop(this.ctx.currentTime + 0.15);
                } catch(e) {}
            },
            // Drawing pen swoosh / Spawn transition
            playWhoosh() {
                if (this.muted) return;
                try {
                    this.init();
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.25);
                    gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start();
                    osc.stop(this.ctx.currentTime + 0.25);
                } catch(e) {}
            },
            // Object deletion retro-frequency decay zap
            playDelete() {
                if (this.muted) return;
                try {
                    this.init();
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(650, this.ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.18);
                    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start();
                    osc.stop(this.ctx.currentTime + 0.18);
                } catch(e) {}
            },
            // Beautiful arpeggiating major triad sweep for challenge complete status
            playSuccess() {
                if (this.muted) return;
                try {
                    this.init();
                    const now = this.ctx.currentTime;
                    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
                    notes.forEach((freq, index) => {
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        osc.type = 'sine';
                        osc.frequency.setValueAtTime(freq, now + index * 0.08);
                        gain.gain.setValueAtTime(0.04, now + index * 0.08);
                        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.3);
                        osc.connect(gain);
                        gain.connect(this.ctx.destination);
                        osc.start(now + index * 0.08);
                        osc.stop(now + index * 0.08 + 0.3);
                    });
                } catch(e) {}
            }
        };

        // Enable Audio on user's first physical interaction with the page to bypass browser policies securely
        window.addEventListener('click', () => {
            AudioSys.init();
        }, { once: true });

        // --- 3. Initialisation de Matter.js ---
        const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Vector, Query, Constraint } = Matter;
        const engine = Engine.create();
        const world = engine.world;
        const container = document.getElementById('canvas-container');
        
        const render = Render.create({
            element: container, engine: engine,
            options: {
                width: window.innerWidth, height: window.innerHeight,
                wireframes: false, 
                background: 'transparent',
                pixelRatio: window.devicePixelRatio || 1
            }
        });
        
        Render.run(render);
        const runner = Runner.create();
        Runner.run(runner, engine);
// ======================================================
// SELECTION D'UN OBJET AVEC LA SOURIS
// ======================================================

render.canvas.addEventListener("mousedown", function (event) {

    const rect = render.canvas.getBoundingClientRect();

    const mousePosition = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };

    const allBodies = Composite.allBodies(world);

    const clicked = Matter.Query.point(allBodies, mousePosition);

    if (clicked.length > 0) {

        if (!clicked[0].isStatic) {

            activeObject = clicked[0];

            AudioSys.playTick(1200,0.08);

        }

    }

});
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse, constraint: { stiffness: 0.15, render: { visible: false } }
        });
        Composite.add(world, mouseConstraint);
        render.mouse = mouse; // Sync mouse scaling factors perfectly

        // --- 4. System & Workspace Controllers ---
        function resizeCanvas() {
            if (!render || !render.canvas) return;
            const w = window.innerWidth;
            const h = window.innerHeight;
            
            render.options.width = w;
            render.options.height = h;
            
            const ratio = window.devicePixelRatio || 1;
            render.canvas.width = w * ratio;
            render.canvas.height = h * ratio;
            render.canvas.style.width = w + "px";
            render.canvas.style.height = h + "px";
            
            Render.setPixelRatio(render, ratio);
            
            // --- FIXED: INTERACTION SCROLL OFFSET SOLUTION FOR SAFARI & RETINA HIGH-DPI ---
            if (mouse) {
                mouse.scale.x = 1.0;
                mouse.scale.y = 1.0;
            }
            
            render.bounds.min.x = 0;
            render.bounds.min.y = 0;
            render.bounds.max.x = w;
            render.bounds.max.y = h;
            
            if (bounds) {
                Composite.remove(world, bounds);
            }
            
            bounds = [
                Bodies.rectangle(w / 2, h + 980, w, 2000, { isStatic: true, label: 'ground', render: { visible: false } }),
                Bodies.rectangle(-1000, h / 2, 2000, h * 2, { isStatic: true, label: 'left-wall', render: { visible: false } }),
                Bodies.rectangle(w + 1000, h / 2, 2000, h * 2, { isStatic: true, label: 'right-wall', render: { visible: false } })
            ];
            Composite.add(world, bounds);
        }

        // --- WINDOW RESIZE LISTENER ---
        window.addEventListener('resize', resizeCanvas);

        function clearEnvironment() {
            AudioSys.playTick(350, 0.2);
            const constraints = Composite.allConstraints(world);
            constraints.forEach(c => {
                if (c && (c.label === 'spring_constraint' || c.label === 'moment_pivot' || c.label === 'moment_string_left' || c.label === 'moment_string_right' || c.label.includes('two_force_spring') || c.label.includes('three_force_spring'))) {
                    Composite.remove(world, c);
                }
            });
            const bodies = Composite.allBodies(world);
            bodies.forEach(b => {
                if (b && (!b.isStatic || b.label === 'inclined_plane')) {
                    Composite.remove(world, b);
                }
            });
            activeObject = null;
            deleteTargetObject = null;
            speedHistory.fill(0);
            tensionHistory.fill(0);
            stretchHistory.fill(0);
        }

        function toggleToolsMenu() {
            AudioSys.playTick(1000, 0.05);
            const submenu = document.getElementById('tools-submenu');
            if (submenu) {
                submenu.style.display = (submenu.style.display === 'none' || submenu.style.display === '') ? 'flex' : 'none';
            }
        }

        function openPhysiqueView() {
            AudioSys.playTick(1000, 0.1);
            const mainMenu = document.getElementById('main-menu-page');
            if (mainMenu) mainMenu.style.display = 'none';
            const physicsLab = document.getElementById('physics-lab-view');
            if (physicsLab) physicsLab.style.display = 'block';
            if (runner) Runner.start(runner, engine);
            isPaused = false;
            resizeCanvas();
            const welcomePage = document.getElementById('welcome-page');
            if (welcomePage) welcomePage.style.display = 'flex';
        }

        function showEmptySectionWarning(moduleName) {
            AudioSys.playTick(600, 0.12);
            const modal = document.getElementById('section-empty-modal');
            if (modal) modal.style.display = 'flex';
        }

        function closeEmptySectionWarning() {
            AudioSys.playTick(500, 0.08);
            const modal = document.getElementById('section-empty-modal');
            if (modal) modal.style.display = 'none';
        }

        // --- NEW: RE-IMPLEMENTED STICKY CHALLENGES CARDS AND OFFER ROUTER ---
        function showMissionsOffer() {
            const missionsOffer = document.getElementById('welcome-page-missions');
            if (missionsOffer) {
                missionsOffer.style.display = 'flex';
            }
        }

        // --- NEW: RE-IMPLEMENTED ROUTINE TRIGGERED WHEN WELCOME SHEET DIALOG DECLINES TOUR ---
        function skipTutorial() {
            AudioSys.playTick(600, 0.08);
            document.getElementById('welcome-page').style.display = 'none';
            showMissionsOffer();
        }

        // --- NEW: RE-IMPLEMENTED ROUTINE TRIGGERED TO SAFELY CLOSE MISSIONS OFFER WITHOUT ERRORS ---
        function closeMissionsOffer() {
            AudioSys.playTick(600, 0.08);
            const welcomeMissions = document.getElementById('welcome-page-missions');
            if (welcomeMissions) {
                welcomeMissions.style.display = 'none';
            }
        }

        function openSettings() {
            AudioSys.playTick(700, 0.12);
            const page = document.getElementById('settings-page');
            page.style.display = 'flex';
            setTimeout(() => page.classList.add('active'), 20);
        }

        // --- NEW: RE-IMPLEMENTED OUTSIDE CLICK HANDLER FOR SETTINGS CARD ---
        function handleOutsideClick(event) {
            const page = document.getElementById('settings-page');
            if (event.target === page) {
                closeSettings();
            }
        }

        function closeSettings() {
            AudioSys.playTick(500, 0.08);
            const page = document.getElementById('settings-page');
            page.classList.remove('active');
            setTimeout(() => page.style.display = 'none', 300);
        }

        function toggleLanguage() {
            AudioSys.playTick(1000, 0.08);
            currentLang = currentLang === 'en' ? 'fr' : 'en';
            const t = translations[currentLang];
            
            const setTxt = (id, txt) => {
                const el = document.getElementById(id);
                if (el) el.innerText = txt;
            };

            if (domElements.langToggle) {
                domElements.langToggle.innerText = t.toggle;
            }
            
            setTxt('lbl-nav-set', t.navSet);
            setTxt('lbl-nav-box', t.navBox);
            setTxt('lbl-nav-ball', t.navBall);
            setTxt('lbl-nav-ramp', t.navRamp);
            setTxt('lbl-nav-spring', t.navSpring);
            setTxt('lbl-nav-moment', t.navMoment);
            setTxt('lbl-nav-three-forces', t.navThreeForces);
            setTxt('lbl-nav-clear', t.navClear);
            setTxt('lbl-nav-tools', t.navTools);
            setTxt('title-set', t.titleSet);
            setTxt('sub-set', t.subSet);
            setTxt('lbl-grav', t.grav);
            setTxt('lbl-rest', t.rest);
            setTxt('lbl-fric', t.fric);
            setTxt('lbl-angle', t.angle);
            setTxt('lbl-close', t.close);
            setTxt('lbl-graph', t.graph);
            setTxt('leg-grav', t.legGrav);
            setTxt('leg-react', t.legReact);
            setTxt('leg-vel', t.legVel);
            setTxt('leg-tension', t.legTension);
            setTxt('lbl-show-ruler', t.showRuler);
            
            setTxt('tut-comp-title', t.tutCompTitle);
            setTxt('tut-comp-sub', t.tutCompSub);
            setTxt('lbl-explore-btn', t.lblExploreBtn);
            setTxt('lbl-go-missions', t.lblGoMissions);
            
            setTxt('lbl-start-btn', t.lblStartBtn);
            setTxt('lbl-skip-btn', t.lblSkipBtn);
            
            setTxt('lbl-homework-title', t.lblHomeworkTitle);
            setTxt('lbl-homework-sub', t.lblHomeworkSub);
            setTxt('lbl-m1-title', t.lblM1Title);
            setTxt('lbl-m1-desc', t.lblM1Desc);
            setTxt('lbl-m1-btn', t.lblM1Btn);
            setTxt('lbl-m2-title', t.lblM2Title);
            setTxt('lbl-m2-desc', t.lblM2Desc);
            setTxt('lbl-m2-btn', t.lblM2Btn);
            setTxt('lbl-m3-title', t.lblM3Title);
            setTxt('lbl-m3-desc', t.lblM3Desc);
            setTxt('lbl-m3-btn', t.lblM3Btn);
            setTxt('lbl-close-homework', t.lblCloseHomework);
            
            setTxt('lbl-abandon-btn', t.lblAbandonBtn);
            setTxt('lbl-scholastic-tools', t.lblScholasticTools);
            setTxt('lbl-restart-tut-btn', t.lblRestartTutBtn);
            setTxt('lbl-start-missions-btn', t.lblStartMissionsBtn);
            setTxt('lbl-reset-settings-btn', t.lblResetSettingsBtn);
            
            if (domElements.lblDeleteObj) {
                domElements.lblDeleteObj.innerText = t.lblDeleteObj;
            }

            setTxt('lbl-tut-prev', t.tutorialPrev);
            setTxt('lbl-tut-next', (tutorialStep === tutorialConfig[currentLang].length - 1) ? t.tutorialFinish : t.tutorialNext);
            setTxt('lbl-tut-skip-btn', currentLang === 'en' ? 'Skip' : 'Passer');

            updateUIValues();
            if (activeMission !== null) {
                updateMissionUI();
            }
        }

        // --- RESTART TUTORIAL SYSTEM CONTROL ---
        function restartTutorialFromSettings() {
            AudioSys.playTick(1100, 0.08);
            closeSettings();
            tutorialActive = true;
            tutorialStep = 1;
            applyTutorialStep();
        }

        function setGravityPreset(val) {
            AudioSys.playTick(1000, 0.05);
            if (domElements.sliderGrav) {
                domElements.sliderGrav.value = val;
                updateUIValues();
            }
        }

        function resetSettings() {
            AudioSys.playTick(450, 0.12);
            if (domElements.sliderGrav) domElements.sliderGrav.value = 9.81;
            if (domElements.sliderRest) domElements.sliderRest.value = 0.20;
            if (domElements.sliderFric) domElements.sliderFric.value = 0.25;
            if (domElements.sliderAngle) domElements.sliderAngle.value = 30;
            if (domElements.sliderMass) domElements.sliderMass.value = 2.00;
            if (domElements.sliderSpringK) domElements.sliderSpringK.value = 0.05;
            if (domElements.showRulerCheckbox) {
                domElements.showRulerCheckbox.checked = true;
                showRuler = true;
            }
            updateUIValues();
        }

        function updateUIValues() {
            if (!domElements.sliderGrav) return;
            const gVal = parseFloat(domElements.sliderGrav.value);
            engine.gravity.y = gVal / 9.81;
            
            const gravValEl = domElements.gravVal;
            const restValEl = domElements.restVal;
            const fricValEl = domElements.fricVal;
            const angleValEl = domElements.angleVal;
            const massValEl = domElements.massVal;
            const springKValEl = domElements.springKVal;

            if (gravValEl) gravValEl.innerText = `${gVal.toFixed(2)} m/s²`;
            if (restValEl) restValEl.innerText = parseFloat(domElements.sliderRest.value).toFixed(2);
            if (fricValEl) fricValEl.innerText = parseFloat(domElements.sliderFric.value).toFixed(2);
            if (angleValEl) angleValEl.innerText = `${domElements.sliderAngle.value}°`;
            if (massValEl) massValEl.innerText = parseFloat(domElements.sliderMass.value).toFixed(2) + ' kg';
            if (springKValEl) springKValEl.innerText = parseFloat(domElements.sliderSpringK.value).toFixed(2);

            const rest = parseFloat(domElements.sliderRest.value);
            const fric = parseFloat(domElements.sliderFric.value);

            const bodies = Composite.allBodies(world);
            bodies.forEach(b => {
                if (!b.isStatic) {
                    b.restitution = rest;
                    b.friction = fric;
                } else if (b.label === 'inclined_plane') {
                    b.friction = fric;
                }
            });
            
            const constraints = Composite.allConstraints(world);
            constraints.forEach(c => {
                if (c.label === 'spring_constraint') {
                    c.stiffness = parseFloat(domElements.sliderSpringK.value);
                }
            });
        }

        // --- 5. Interactive Spawning Systems ---
        function spawnObject(type, customX, customY) {
            AudioSys.playTick(900, 0.1);
            const rest = parseFloat(domElements.sliderRest.value);
            const fric = parseFloat(domElements.sliderFric.value);
            const objectMass = parseFloat(domElements.sliderMass.value);
            
            const ink = inkColors[Math.floor(Math.random() * inkColors.length)];
            const properties = { 
                restitution: rest, 
                friction: fric, 
                density: 0.002,
                render: {
                    fillStyle: ink.fill,
                    strokeStyle: ink.stroke,
                    lineWidth: 3
                }
            };
            
            const spawnX = (customX !== undefined) ? customX : window.innerWidth / 2;
            const spawnY = (customY !== undefined) ? customY : 150;
            
            let body = (type === 'box') ? Bodies.rectangle(spawnX, spawnY, 60, 60, properties) : Bodies.circle(spawnX, spawnY, 30, properties);
            // Assign custom weight mass directly to the newborn body
            Matter.Body.setMass(body, objectMass);
            
            activeObject = body;
            Composite.add(world, body);

            if (tutorialActive && tutorialStep === 1) {
                nextTutorialStep();
            }
        }

        function spawnInclinedPlane() {
            AudioSys.playWhoosh();
            const deg = parseFloat(domElements.sliderAngle.value);
            const rad = (deg * Math.PI) / 180;
            const fric = parseFloat(domElements.sliderFric.value);
            
            let ramp = Bodies.rectangle(window.innerWidth / 2 + 100, window.innerHeight - 200, 550, 25, {
                isStatic: true,
                angle: rad,
                friction: fric,
                label: 'inclined_plane',
                render: { 
                    fillStyle: '#ffffff',
                    strokeStyle: '#475569',
                    lineWidth: 3
                }
            });
            Composite.add(world, ramp);

            if (tutorialActive && tutorialStep === 10) {
                nextTutorialStep();
            }
        }

        function spawnSpringMass() {
            AudioSys.playWhoosh();
            const rest = parseFloat(domElements.sliderRest.value);
            const fric = parseFloat(domElements.sliderFric.value);
            const objectMass = parseFloat(domElements.sliderMass.value);
            const stiffness = parseFloat(domElements.sliderSpringK.value);

            const spawnX = window.innerWidth / 2;
            const properties = {
                restitution: rest,
                friction: fric,
                render: {
                    fillStyle: 'rgba(124, 58, 237, 0.15)',
                    strokeStyle: '#7c3aed',
                    lineWidth: 3
                }
            };

            let block = Bodies.rectangle(spawnX, 220, 60, 60, properties);
            Matter.Body.setMass(block, objectMass);

            let spring = Constraint.create({
                pointA: { x: spawnX, y: 40 },
                bodyB: block,
                stiffness: stiffness,
                damping: 0.05,
                label: 'spring_constraint',
                render: { visible: false }
            });

            activeObject = block;
            Composite.add(world, [block, spring]);
        }

        function spawnMomentPlate() {
            AudioSys.playWhoosh();
            clearEnvironment();

            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2 - 60;
            const radius = 100;

            let plate = Bodies.circle(cx, cy, radius, {
                density: 0.001,
                frictionAir: 0.05,
                label: 'moment_plate',
                render: {
                    fillStyle: 'rgba(71, 85, 105, 0.05)',
                    strokeStyle: '#475569',
                    lineWidth: 3
                }
            });

            let pivotConstraint = Constraint.create({
                pointA: { x: cx, y: cy },
                bodyB: plate,
                pointB: { x: 0, y: 0 },
                stiffness: 1.0,
                length: 0,
                label: 'moment_pivot'
            });

            let leftPegOffset = { x: -70, y: 0 };
            let mass1 = Bodies.rectangle(cx - 70, cy + 140, 45, 45, {
                density: 0.004,
                label: 'moment_mass_left',
                render: {
                    fillStyle: 'rgba(220, 38, 38, 0.15)',
                    strokeStyle: '#dc2626',
                    lineWidth: 3
                }
            });
            Matter.Body.setMass(mass1, 3.0);

            let string1 = Constraint.create({
                bodyA: plate,
                pointA: leftPegOffset,
                bodyB: mass1,
                pointB: { x: 0, y: -22.5 },
                stiffness: 0.9,
                length: 100,
                label: 'moment_string_left',
                render: { strokeStyle: '#64748b', lineWidth: 2 }
            });

            let rightPegOffset = { x: 105, y: 0 };
            let mass2 = Bodies.rectangle(cx + 105, cy + 140, 40, 40, {
                density: 0.003,
                label: 'moment_mass_right',
                render: {
                    fillStyle: 'rgba(22, 163, 74, 0.15)',
                    strokeStyle: '#16a34a',
                    lineWidth: 3
                }
            });
            Matter.Body.setMass(mass2, 2.0);

            let string2 = Constraint.create({
                bodyA: plate,
                pointA: rightPegOffset,
                bodyB: mass2,
                pointB: { x: 0, y: -20 },
                stiffness: 0.9,
                length: 100,
                label: 'moment_string_right',
                render: { strokeStyle: '#64748b', lineWidth: 2 }
            });

            activeObject = plate;
            Composite.add(world, [plate, pivotConstraint, mass1, string1, mass2, string2]);
        }

        function spawnTwoForcePlate() {
            AudioSys.playWhoosh();
            clearEnvironment();
            
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2 - 50;
            
            let plate = Bodies.polygon(cx, cy, 6, 45, {
                density: 0.002,
                frictionAir: 0.08,
                label: 'two_force_plate',
                render: {
                    fillStyle: 'rgba(37, 99, 235, 0.04)',
                    strokeStyle: '#2563eb',
                    lineWidth: 3
                }
            });
            
            let leftD = Constraint.create({
                pointA: { x: cx - 240, y: cy },
                bodyB: plate,
                pointB: { x: -40, y: 0 },
                stiffness: 0.08,
                length: 120,
                label: 'two_force_spring_left'
            });
            
            let rightD = Constraint.create({
                pointA: { x: cx + 240, y: cy },
                bodyB: plate,
                pointB: { x: 40, y: 0 },
                stiffness: 0.08,
                length: 120,
                label: 'two_force_spring_right'
            });
            
            activeObject = plate;
            Composite.add(world, [plate, leftD, rightD]);
        }

        // --- NEW: SPAWN THREE-FORCE EQUILIBRIUM EXPERIMENT (LESSON III) ---
        function spawnThreeForceExperiment() {
            AudioSys.playWhoosh();
            clearEnvironment();

            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2 - 50;
            const objectMass = parseFloat(domElements.sliderMass.value);

            let plate = Bodies.rectangle(cx, cy, 140, 60, {
                density: 0.002,
                frictionAir: 0.08,
                label: 'three_force_plate',
                render: {
                    fillStyle: 'rgba(37, 99, 235, 0.05)',
                    strokeStyle: '#2563eb',
                    lineWidth: 3
                }
            });
            Matter.Body.setMass(plate, objectMass);

            let leftT = Constraint.create({
                pointA: { x: cx - 180, y: cy - 150 },
                bodyB: plate,
                pointB: { x: -60, y: 0 },
                stiffness: 0.06,
                length: 120,
                label: 'three_force_spring_left',
                render: { strokeStyle: '#7c3aed', lineWidth: 2.5 }
            });

            let rightT = Constraint.create({
                pointA: { x: cx + 180, y: cy - 150 },
                bodyB: plate,
                pointB: { x: 60, y: 0 },
                stiffness: 0.06,
                length: 120,
                label: 'three_force_spring_right',
                render: { strokeStyle: '#ea580c', lineWidth: 2.5 }
            });

            activeObject = plate;
            Composite.add(world, [plate, leftT, rightT]);
        }

        // --- HANDLER FOR SELECTED OBJECT DELETION IN ACCORDANCE WITH RIGHT-CLICK TRIGGERS ---
        function handleContextMenuDelete() {
            deleteTargetObject = activeObject; // ensure we delete the active object
            deleteActiveObject();
            const menu = domElements.contextMenu;
            if (menu) menu.style.display = 'none';
        }

        // --- TUTORIAL SYSTEM IMPLEMENTATION AND NAVIGATION CONTROLLERS ---
        function startTutorial() {
            AudioSys.playTick(1200, 0.1);
            const welcome = document.getElementById('welcome-page');
            if (welcome) welcome.style.display = 'none';
            const blocker = document.getElementById('tutorial-blocker');
            if (blocker) blocker.style.display = 'block';
            tutorialActive = true;
            tutorialStep = 1;
            applyTutorialStep();
        }

        function applyTutorialStep() {
            const steps = tutorialConfig[currentLang];
            const step = steps[tutorialStep];
            if (!step) return;
            
            // Effacer les surbrillances précédentes
            document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));

            const stepHeader = document.getElementById('tutorial-step-header');
            const stepText = document.getElementById('tutorial-text');
            if (stepHeader) stepHeader.innerText = step.header || "";
            if (stepText) stepText.innerText = step.text || "";

            // Appliquer la surbrillance au besoin
            if (step.target) {
                const target = document.getElementById(step.target);
                if (target) {
                    target.classList.add('tutorial-highlight');
                }
            }

            positionTutorialCard(step.target, step.align);

            // Afficher ou masquer le bouton de retour
            const btnPrev = domElements.btnTutPrev;
            if (btnPrev) {
                btnPrev.style.display = (tutorialStep === 1) ? 'none' : 'inline-flex';
            }

            // Traduire le bouton suivant
            const btnNextLabel = document.getElementById('lbl-tut-next');
            if (btnNextLabel) {
                btnNextLabel.innerText = (tutorialStep === steps.length - 1) 
                    ? translations[currentLang].tutorialFinish 
                    : translations[currentLang].tutorialNext;
            }
        }

        function nextTutorialStep() {
            AudioSys.playTick(1000, 0.05);
            const steps = tutorialConfig[currentLang];
            if (tutorialStep >= steps.length - 1) {
                const card = document.getElementById('tutorial-card');
                const blocker = document.getElementById('tutorial-blocker');
                if (card) card.style.display = 'none';
                if (blocker) blocker.style.display = 'none';
                tutorialActive = false;
                document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
                showMissionsOffer();
            } else {
                tutorialStep++;
                applyTutorialStep();
            }
        }

        function prevTutorialStep() {
            AudioSys.playTick(900, 0.05);
            if (tutorialActive && tutorialStep > 1) {
                tutorialStep--;
                applyTutorialStep();
            }
        }

        function positionTutorialCard(targetId, align) {
            const card = document.getElementById('tutorial-card');
            if (!card) return;
            card.style.display = 'block';
            
            if (!targetId || align === 'center') {
                // Positionnement centré
                card.style.top = '50%';
                card.style.left = '50%';
                card.style.transform = 'translate(-50%, -50%)';
                return;
            }

            const target = document.getElementById(targetId);
            if (!target) return;
            const rect = target.getBoundingClientRect();
            
            card.style.transform = 'none';
            let topPos = 0;
            let leftPos = 0;

            if (align === 'bottom') {
                topPos = rect.bottom + window.scrollY + 12;
                leftPos = rect.left + window.scrollX + (card.offsetWidth / 2);
            } else if (align === 'top') {
                topPos = rect.top + window.scrollY - card.offsetHeight - 12;
                leftPos = rect.left + window.scrollX + (rect.width / 2) - (card.offsetWidth / 2);
            } else if (align === 'left') {
                topPos = rect.top + window.scrollY + (rect.height / 2) - (card.offsetHeight / 2);
                leftPos = rect.left + window.scrollX - card.offsetWidth - 16;
            } else if (align === 'right') {
                topPos = rect.top + window.scrollY + (rect.height / 2) - (card.offsetHeight / 2);
                leftPos = rect.right + window.scrollX + 16;
            }

            // Vérification des limites de l'écran
            if (leftPos < 20) leftPos = 20;
            if (leftPos + card.offsetWidth > window.innerWidth - 20) {
                leftPos = window.innerWidth - card.offsetWidth - 20;
            }
            if (topPos < 20) topPos = 20;

            card.style.top = topPos + 'px';
            card.style.left = leftPos + 'px';
        }

        function abortTutorial() {
            AudioSys.playTick(400, 0.12);
            const card = document.getElementById('tutorial-card');
            const blocker = document.getElementById('tutorial-blocker');
            if (card) card.style.display = 'none';
            if (blocker) blocker.style.display = 'none';
            tutorialActive = false;
            document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
            showMissionsOffer();
        }

        function openMissionsMenu() {
            AudioSys.playTick(700, 0.1);
            closeSettings();
            closeMissionsOffer();
            const menu = document.getElementById('mission-selection-overlay');
            if (menu) menu.style.display = 'flex';
        }

        function closeMissionsMenu() {
            AudioSys.playTick(600, 0.08);
            const menu = document.getElementById('mission-selection-overlay');
            if (menu) menu.style.display = 'none';
        }

        // --- RE-IMPLEMENTED SIMULATION ACTION CONTROLLERS ---
        function togglePlayPause() {
            AudioSys.playTick(900, 0.05);
            const playPauseBtn = document.getElementById('btn-play-pause');
            if (isPaused) {
                isPaused = false;
                if (typeof Runner !== 'undefined' && runner) {
                    Runner.start(runner, engine);
                }
                if (playPauseBtn) {
                    playPauseBtn.innerHTML = '⏸️ <span id="lbl-play-pause">Pause</span>';
                }
                if (tutorialActive && tutorialStep === 5) {
                    nextTutorialStep();
                }
            } else {
                isPaused = true;
                if (typeof Runner !== 'undefined' && runner) {
                    Runner.stop(runner);
                }
                if (playPauseBtn) {
                    playPauseBtn.innerHTML = '▶️ <span id="lbl-play-pause">Play</span>';
                }
                if (tutorialActive && tutorialStep === 5) {
                    nextTutorialStep();
                } else if (!tutorialActive) {
                    const pausedOverlay = document.getElementById('paused-menu-overlay');
                    if (pausedOverlay) pausedOverlay.style.display = 'flex';
                }
            }
        }

        function resumeSimulation() {
            AudioSys.playTick(1000, 0.05);
            isPaused = false;
            if (typeof Runner !== 'undefined' && runner) {
                Runner.start(runner, engine);
            }
            const pausedOverlay = document.getElementById('paused-menu-overlay');
            if (pausedOverlay) pausedOverlay.style.display = 'none';
            const playPauseBtn = document.getElementById('btn-play-pause');
            if (playPauseBtn) {
                playPauseBtn.innerHTML = '⏸️ <span id="lbl-play-pause">Pause</span>';
            }
        }

        function returnToMainMenu() {
            AudioSys.playTick(800, 0.15);
            clearEnvironment();
            const pausedOverlay = document.getElementById('paused-menu-overlay');
            if (pausedOverlay) pausedOverlay.style.display = 'none';
            
            const elementsToHide = [
                'tutorial-card', 'tutorial-blocker', 'welcome-page-missions',
                'mission-card', 'mission-selection-overlay', 'settings-page', 'section-empty-modal',
                'welcome-page'
            ];
            elementsToHide.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            const physicsLab = document.getElementById('physics-lab-view');
            if (physicsLab) physicsLab.style.display = 'none';
            const mainMenu = document.getElementById('main-menu-page');
            if (mainMenu) mainMenu.style.display = 'flex';
            
            if (typeof Runner !== 'undefined' && runner) {
                Runner.stop(runner);
            }
            isPaused = false;
            tutorialActive = false;
            activeMission = null;
        }

        // --- CHALLENGE HOMEWORK SYSTEM CONTROLLERS ---
        function startMission(missionId) {
            AudioSys.playWhoosh();
            activeMission = missionId;
            missionMaxSpeedReached = 0;
            mission3SlideState = 'idle';
            mission3Timer = 0;
            missionCompletedStatus = false;

            clearEnvironment();
            closeMissionsMenu();

            const card = document.getElementById('mission-card');
            if (card) card.style.display = 'block';
            const btnNext = document.getElementById('btn-next-mission-congrats');
            if (btnNext) btnNext.style.display = 'none';

            updateMissionUI();
        }

        function abandonMission() {
            AudioSys.playTick(400, 0.12);
            activeMission = null;
            document.getElementById('mission-card').style.display = 'none';
        }

        function updateMissionUI() {
            const t = translations[currentLang];
            const descLabel = document.getElementById('lbl-active-mission-desc');
            const statusLabel = document.getElementById('lbl-active-mission-status');

            if (activeMission === 1) {
                descLabel.innerText = t.mission1Text;
                let curPos = 0;
                if (activeObject) {
                    curPos = Math.max(0, (activeObject.position.x - 120) / 80);
                }
                statusLabel.innerText = t.m1Status.replace('{val}', curPos.toFixed(2));
            } else if (activeMission === 2) {
                descLabel.innerText = t.mission2Text;
                statusLabel.innerText = t.m2Status.replace('{val}', missionMaxSpeedReached.toFixed(2));
            } else if (activeMission === 3) {
                descLabel.innerText = t.mission3Text;
                let stateText = t.m3NotStarted;
                if (mission3SlideState === 'sliding') stateText = t.m3Sliding;
                if (mission3SlideState === 'stopped') stateText = t.m3Ended;
                statusLabel.innerText = t.m3Status.replace('{state}', stateText).replace('{val}', mission3Timer.toFixed(2));
            }
        }

        function evaluateMissionsRealTime(currentSpeed) {
            if (missionCompletedStatus) return;

            const originX = 120;
            const scalePx = 80;

            if (activeMission === 1) {
                if (activeObject && Composite.allBodies(world).includes(activeObject)) {
                    const blockPosInMeters = (activeObject.position.x - originX) / scalePx;
                    const speed = activeObject.speed;
                    updateMissionUI();
                    if (Math.abs(blockPosInMeters - 5.0) <= 0.12 && speed < 0.05) {
                        triggerMissionComplete();
                    }
                }
            } else if (activeMission === 2) {
                if (currentSpeed > missionMaxSpeedReached) {
                    missionMaxSpeedReached = currentSpeed;
                    updateMissionUI();
                }
                if (missionMaxSpeedReached >= 10.0) {
                    triggerMissionComplete();
                }
            } else if (activeMission === 3) {
                if (activeObject && Composite.allBodies(world).includes(activeObject)) {
                    const speed = activeObject.speed;
                    if (mission3SlideState === 'idle' && speed > 1.0) {
                        mission3SlideState = 'sliding';
                        mission3StartTime = Date.now();
                        AudioSys.playTick(1300, 0.05);
                    } else if (mission3SlideState === 'sliding') {
                        mission3Timer = (Date.now() - mission3StartTime) / 1000;
                        updateMissionUI();
                        if (speed < 0.05) {
                            mission3SlideState = 'stopped';
                            updateMissionUI();
                            if (mission3Timer >= 2.5 && mission3Timer <= 3.5) {
                                triggerMissionComplete();
                            } else {
                                setTimeout(() => {
                                    if (activeMission === 3 && mission3SlideState === 'stopped') {
                                        mission3SlideState = 'idle';
                                        mission3Timer = 0;
                                        updateMissionUI();
                                    }
                                }, 1500);
                            }
                        }
                    }
                }
            }
        }

        function triggerMissionComplete() {
            missionCompletedStatus = true;
            AudioSys.playSuccess(); // Trigger arpeggio Success chime!
            const successTitle = currentLang === 'en' ? "Mission Success! 🎉" : "Mission Réussie ! 🎉";
            const successText = currentLang === 'en' ? "You completed the homework successfully!" : "Vous avez réussi votre devoir de physique !";
            document.getElementById('lbl-active-mission-head').innerText = successTitle;
            document.getElementById('lbl-active-mission-desc').innerText = successText;
            document.getElementById('btn-next-mission-congrats').style.display = 'block';
        }

        function nextMissionSuccess() {
            AudioSys.playTick(900, 0.08);
            activeMission = null;
            document.getElementById('mission-card').style.display = 'none';
            openMissionsMenu();
        }

        // Student's graphed notebook curve
        const gCanvas = document.getElementById('graph-canvas');
        const gCtx = gCanvas.getContext('2d');
        gCanvas.width = 290;
        gCanvas.height = 110;

        function renderKinematicGraph() {
            if (document.getElementById('physics-lab-view').style.display !== 'block') {
                requestAnimationFrame(renderKinematicGraph);
                return;
            }
            let currentSpeed = 0;
            let currentTension = 0;
            let currentStretch = 0;
            let isSpringActive = false;

            const constraints = Composite.allConstraints(world);
            const spring = constraints.find(c => c.label === 'spring_constraint');

            if (activeObject && Composite.allBodies(world).includes(activeObject)) {
                if (activeObject.label !== 'inclined_plane' && activeObject.label !== 'two_force_plate' && activeObject.label !== 'three_force_plate') {
                    currentSpeed = Math.sqrt(activeObject.velocity.x ** 2 + activeObject.velocity.y ** 2);
                }
                
                if (spring && spring.bodyB === activeObject) {
                    isSpringActive = true;
                    const anchorY = spring.pointA.y;
                    const dy = activeObject.position.y - anchorY;
                    currentStretch = Math.max(0, (dy - 100) / 80); // in meters
                    currentTension = Math.max(0, (dy - 100) * spring.stiffness * 0.95); // Tension in N
                }
            }
            
            speedHistory.push(currentSpeed);
            speedHistory.shift();

            tensionHistory.push(currentTension);
            tensionHistory.shift();

            stretchHistory.push(currentStretch);
            stretchHistory.shift();

            gCtx.clearRect(0, 0, gCanvas.width, gCtx.canvas.height);
            
            // Graph-paper horizontal guides
            gCtx.strokeStyle = 'rgba(37, 99, 235, 0.08)';
            gCtx.lineWidth = 1.5;
            for (let i = 15; i < gCanvas.height; i += 15) {
                gCtx.beginPath();
                gCtx.moveTo(0, i);
                gCtx.lineTo(gCanvas.width, i);
                gCtx.stroke();
            }

            // Draw Y-Axis Graduation Numbers inside the graph canvas for exact measurements
            gCtx.save();
            gCtx.fillStyle = 'rgba(37, 99, 235, 0.5)';
            gCtx.font = '9px monospace';
            gCtx.textAlign = 'left';

            if (isSpringActive) {
                // --- HOOKE'S LAW MODE (Plots T vs Delta l) ---
                document.getElementById('lbl-graph').innerText = translations[currentLang].graphHooke;
                document.getElementById('val-exact-speed').innerText = `${currentTension.toFixed(2)} N / ${(currentStretch * 100).toFixed(1)} cm`;

                gCtx.fillText("15 N", 6, gCanvas.height - (15 * 6) - 2);
                gCtx.fillText("10 N", 6, gCanvas.height - (10 * 6) - 2);
                gCtx.fillText("5 N", 6, gCanvas.height - (5 * 6) - 2);
                gCtx.restore();

                gCtx.beginPath();
                gCtx.strokeStyle = '#ea580c';
                gCtx.lineWidth = 2.5;

                const step = gCanvas.width / (tensionHistory.length - 1);
                for (let i = 0; i < tensionHistory.length; i++) {
                    const x = i * step;
                    const y = gCanvas.height - (tensionHistory[i] * 6);
                    if (i === 0) {
                        gCtx.moveTo(x, y);
                    } else {
                        gCtx.lineTo(x, y);
                    }
                }
                gCtx.stroke();
            } else {
                // --- STANDARD SPEED MAGNITUDE PLOT ---
                document.getElementById('lbl-graph').innerText = translations[currentLang].graph;
                document.getElementById('val-exact-speed').innerText = `${currentSpeed.toFixed(2)} m/s`;

                gCtx.fillText("25 m/s", 6, gCanvas.height - (25 * 3.5) - 2);
                gCtx.fillText("15 m/s", 6, gCanvas.height - (15 * 3.5) - 2);
                gCtx.fillText("5 m/s", 6, gCanvas.height - (5 * 3.5) - 2);
                gCtx.restore();

                gCtx.beginPath();
                gCtx.strokeStyle = '#2563eb';
                gCtx.lineWidth = 2.5;

                const step = gCanvas.width / (speedHistory.length - 1);
                for (let i = 0; i < speedHistory.length; i++) {
                    const x = i * step;
                    const y = gCanvas.height - (speedHistory[i] * 3.5);
                    if (i === 0) {
                        gCtx.moveTo(x, y);
                    } else {
                        gCtx.lineTo(x, y);
                    }
                }
                gCtx.stroke();
            }

            requestAnimationFrame(renderKinematicGraph);
        }

        // --- RE-IMPLEMENTED RULE CHECKBOX CHANGE HANDLER ---
        function handleRulerCheckboxChange(e) {
            showRuler = e.target.checked;
            AudioSys.playTick(600, 0.05);
        }

        function initSliders() {
            const slidersMap = [
                { slider: domElements.sliderGrav, soundFreq: 450 },
                { slider: domElements.sliderRest, soundFreq: 500 },
                { slider: domElements.sliderFric, soundFreq: 550 },
                { slider: domElements.sliderAngle, soundFreq: 600 },
                { slider: domElements.sliderMass, soundFreq: 650 },
                { slider: domElements.sliderSpringK, soundFreq: 700 }
            ];
            
            slidersMap.forEach(item => {
                if (item.slider) {
                    item.slider.addEventListener('input', () => {
                        updateUIValues();
                        AudioSys.playTick(item.soundFreq + (parseFloat(item.slider.value) * 15), 0.02, 'sine');
                    });
                }
            });
            updateUIValues();
        }

        function deleteActiveObject() {
            if (deleteTargetObject) {
                AudioSys.playDelete(); // Dynamic retro zap deletion sweep sound!
                const toDelete = deleteTargetObject;
                
                // Safely clean constraints attached to this body first
                const constraints = Composite.allConstraints(world);
                constraints.forEach(c => {
                    if (c && (c.bodyA === toDelete || c.bodyB === toDelete)) {
                        Composite.remove(world, c);
                    }
                });
                
                Composite.remove(world, toDelete);
                
                if (activeObject === toDelete) activeObject = null;
                deleteTargetObject = null;
            }
        }

        function drawArrow(ctx, fromX, fromY, toX, toY, color, lineWidth = 3) {
            const dx = toX - fromX;
            const dy = toY - fromY;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 0.01) return;

            const angle = Math.atan2(dy, dx);
            const headLength = Math.min(14, Math.max(8, len * 0.22));

            ctx.save();
            ctx.strokeStyle = color;
            ctx.fillStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(toX, toY);
            ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6));
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        function drawSpringCoil(ctx, startX, startY, endX, endY, coils = 14, amplitude = 12) {
            const dx = endX - startX;
            const dy = endY - startY;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 5) return;

            const ux = dx / len;
            const uy = dy / len;
            const px = -uy;
            const py = ux;
            const lead = Math.min(26, len * 0.18);
            const coilLen = Math.max(1, len - lead * 2);

            ctx.save();
            ctx.strokeStyle = '#7c3aed';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(startX + ux * lead, startY + uy * lead);

            const steps = coils * 2;
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const offset = (i % 2 === 0 ? -1 : 1) * amplitude;
                const x = startX + ux * (lead + coilLen * t) + px * offset;
                const y = startY + uy * (lead + coilLen * t) + py * offset;
                ctx.lineTo(x, y);
            }

            ctx.lineTo(endX, endY);
            ctx.stroke();
            ctx.restore();
        }

        function drawDynamometer(ctx, startX, startY, endX, endY, label, value) {
            const dx = endX - startX;
            const dy = endY - startY;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 5) return;

            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;
            const angle = Math.atan2(dy, dx);

            ctx.save();
            ctx.translate(midX, midY);
            ctx.rotate(angle);

            const bodyW = Math.min(95, Math.max(54, len * 0.42));
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(-bodyW / 2, -14, bodyW, 28, 7);
            } else {
                ctx.rect(-bodyW / 2, -14, bodyW, 28);
            }
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#1e293b';
            ctx.font = "bold 10px monospace";
            ctx.textAlign = 'center';
            ctx.fillText(label, 0, -2);
            ctx.fillStyle = '#2563eb';
            ctx.fillText(`${value} N`, 0, 10);
            ctx.restore();
        }

        // Ink sketch style render cycle for vector arrows and Scholastic custom drawings
        Matter.Events.on(render, 'afterRender', () => {
            if (document.getElementById('physics-lab-view').style.display !== 'block') return;
            const ctx = render.context;
            const bodies = Composite.allBodies(world);
            const constraints = Composite.allConstraints(world);
            const pairs = (engine.pairs && engine.pairs.list) ? engine.pairs.list : [];

            // --- Draw Hand-Drawn Ground Line with Pencil Hatch Shading ---
            const groundY = window.innerHeight - 20;
            ctx.beginPath();
            ctx.moveTo(0, groundY);
            ctx.lineTo(window.innerWidth, groundY);
            ctx.strokeStyle = '#1e293b'; // Fountain Pen Ink Dark Slate
            ctx.lineWidth = 4;
            ctx.stroke();

            // Diagonal Shading Hatching below the ground line
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)'; // Soft graphite grey pencils
            ctx.lineWidth = 2;
            for (let x = 0; x < window.innerWidth; x += 16) {
                ctx.moveTo(x, groundY);
                ctx.lineTo(x - 8, groundY + 12);
            }
            ctx.stroke();

            // --- Draw Graduation Ticks & Metric Numbering (Conditional on showRuler) ---
            if (showRuler) {
                ctx.save();
                ctx.strokeStyle = '#1e293b'; // Fountain Pen Dark Slate
                ctx.fillStyle = '#1e293b';
                ctx.font = "bold 12px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.textAlign = 'center';

                const originX = 120; // Anchor origin neatly past the red margin margin
                const scalePx = 80;  // Metric scaling factor: 80 pixels = 1 meter

                for (let x = originX; x < window.innerWidth; x += scalePx) {
                    const meterValue = Math.round((x - originX) / scalePx);

                    // Major Ticks (Drawn upwards from ground line)
                    ctx.beginPath();
                    ctx.moveTo(x, groundY);
                    ctx.lineTo(x, groundY - 10);
                    ctx.lineWidth = 2.5;
                    ctx.stroke();

                    // Draw metric label just above major ticks
                    ctx.fillText(meterValue + ' m', x, groundY - 14);

                    // Minor Subdivision Ticks (drawn between main meters)
                    ctx.lineWidth = 1;
                    for (let j = 1; j < 10; j++) {
                        const subX = x + j * (scalePx / 10);
                        if (subX < window.innerWidth) {
                            ctx.beginPath();
                            ctx.moveTo(subX, groundY);
                            ctx.lineTo(subX, groundY - (j === 5 ? 7 : 4));
                            ctx.stroke();
                        }
                    }
                }
                ctx.restore();
            }

            // --- Render Dynamic Hand-Coiled Physical Springs ---
            constraints.forEach(c => {
                if (c && c.label === 'spring_constraint' && c.bodyB && c.bodyB.position) {
                    const startX = c.pointA.x;
                    const startY = c.pointA.y;
                    const endX = c.bodyB.position.x;
                    const endY = c.bodyB.position.y;
                    
                    drawSpringCoil(ctx, startX, startY, endX, endY, 14, 12);
                }
            });

            // --- Render Two-Forces Solid Body Equilibrium Experiment (Lesson I) ---
            const leftSpring = constraints.find(c => c.label === 'two_force_spring_left');
            const rightSpring = constraints.find(c => c.label === 'two_force_spring_right');
            const forcePlate = bodies.find(b => b.label === 'two_force_plate');

            if (leftSpring && rightSpring && forcePlate) {
                const startLeft = leftSpring.pointA;
                const endLeft = Vector.add(forcePlate.position, leftSpring.pointB);
                const lenLeft = Vector.magnitude(Vector.sub(startLeft, endLeft));
                const elongationLeft = Math.max(0, lenLeft - leftSpring.length);
                const forceLeftN = (elongationLeft * leftSpring.stiffness * 0.95).toFixed(1);

                const startRight = rightSpring.pointA;
                const endRight = Vector.add(forcePlate.position, rightSpring.pointB);
                const lenRight = Vector.magnitude(Vector.sub(startRight, endRight));
                const elongationRight = Math.max(0, lenRight - rightSpring.length);
                const forceRightN = (elongationRight * rightSpring.stiffness * 0.95).toFixed(1);

                drawDynamometer(ctx, startLeft.x, startLeft.y, endLeft.x, endLeft.y, "D2 (Left)", forceLeftN);
                drawDynamometer(ctx, startRight.x, startRight.y, endRight.x, endRight.y, "D1 (Right)", forceRightN);

                ctx.fillStyle = '#dc2626';
                ctx.beginPath();
                ctx.arc(endLeft.x, endLeft.y, 4, 0, Math.PI * 2);
                ctx.arc(endRight.x, endRight.y, 4, 0, Math.PI * 2);
                ctx.fill();

                drawArrow(ctx, endLeft.x, endLeft.y, endLeft.x - (parseFloat(forceLeftN) * 8), endLeft.y, '#7c3aed', 3);
                drawArrow(ctx, endRight.x, endRight.y, endRight.x + (parseFloat(forceRightN) * 8), endRight.y, '#dc2626', 3);

                ctx.fillStyle = '#7c3aed';
                ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("F2", endLeft.x - (parseFloat(forceLeftN) * 8) - 18, endLeft.y - 8);

                ctx.fillStyle = '#dc2626';
                ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("F1", endRight.x + (parseFloat(forceRightN) * 8) + 6, endRight.y - 8);

                ctx.save();
                ctx.fillStyle = '#1e293b';
                ctx.font = "bold 15px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.textAlign = 'center';
                if (Math.abs(parseFloat(forceLeftN) - parseFloat(forceRightN)) < 0.2) {
                    ctx.fillText("Equilibrium Achieved: F1 + F2 = 0  🎉", window.innerWidth / 2, window.innerHeight - 80);
                } else {
                    ctx.fillText("Non-Equilibrium: F1 ≠ F2", window.innerWidth / 2, window.innerHeight - 80);
                }
                ctx.restore();
            }

            // --- Render Three-Forces Solid Body Equilibrium Experiment (Lesson III) ---
            const leftThreeSpring = constraints.find(c => c.label === 'three_force_spring_left');
            const rightThreeSpring = constraints.find(c => c.label === 'three_force_spring_right');
            const threeForcePlate = bodies.find(b => b.label === 'three_force_plate');

            if (leftThreeSpring && rightThreeSpring && threeForcePlate) {
                const startLeft = leftThreeSpring.pointA;
                const endLeft = Vector.add(threeForcePlate.position, leftThreeSpring.pointB);
                const lenLeft = Vector.magnitude(Vector.sub(startLeft, endLeft));
                const elongationLeft = Math.max(0, lenLeft - leftThreeSpring.length);
                const forceLeftN = (elongationLeft * leftThreeSpring.stiffness * 0.95).toFixed(1);

                const startRight = rightThreeSpring.pointA;
                const endRight = Vector.add(threeForcePlate.position, rightThreeSpring.pointB);
                const lenRight = Vector.magnitude(Vector.sub(startRight, endRight));
                const elongationRight = Math.max(0, lenRight - rightThreeSpring.length);
                const forceRightN = (elongationRight * rightThreeSpring.stiffness * 0.95).toFixed(1);

                // Draw Dynamometers
                drawDynamometer(ctx, startLeft.x, startLeft.y, endLeft.x, endLeft.y, "D1 (Left)", forceLeftN);
                drawDynamometer(ctx, startRight.x, startRight.y, endRight.x, endRight.y, "D2 (Right)", forceRightN);

                // Left & Right Tension force vectors originating at attachment points
                const dirLeft = Vector.normalise(Vector.sub(startLeft, endLeft));
                const dirRight = Vector.normalise(Vector.sub(startRight, endRight));
                
                const fLeftVector = Vector.mult(dirLeft, parseFloat(forceLeftN) * 15);
                const fRightVector = Vector.mult(dirRight, parseFloat(forceRightN) * 15);

                drawArrow(ctx, endLeft.x, endLeft.y, endLeft.x + fLeftVector.x, endLeft.y + fLeftVector.y, '#7c3aed', 3.5);
                drawArrow(ctx, endRight.x, endRight.y, endRight.x + fRightVector.x, endRight.y + fRightVector.y, '#ea580c', 3.5);

                ctx.fillStyle = '#7c3aed';
                ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("F1", endLeft.x + fLeftVector.x + 8, endLeft.y + fLeftVector.y - 8);

                ctx.fillStyle = '#ea580c';
                ctx.fillText("F2", endRight.x + fRightVector.x + 8, endRight.y + fRightVector.y - 8);

                // Draw Action Lines intersecting at concurrent point
                ctx.save();
                ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([4, 4]);

                ctx.beginPath();
                ctx.moveTo(endLeft.x - dirLeft.x * 200, endLeft.y - dirLeft.y * 200);
                ctx.lineTo(endLeft.x + dirLeft.x * 350, endLeft.y + dirLeft.y * 350);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(endRight.x - dirRight.x * 200, endRight.y - dirRight.y * 200);
                ctx.lineTo(endRight.x + dirRight.x * 350, endRight.y + dirRight.y * 350);
                ctx.stroke();

                // Gravity action line
                ctx.beginPath();
                ctx.moveTo(threeForcePlate.position.x, threeForcePlate.position.y - 250);
                ctx.lineTo(threeForcePlate.position.x, threeForcePlate.position.y + 250);
                ctx.stroke();
                ctx.restore();

                // Draw closed Force Triangle
                const polyX = 110;
                const polyY = window.innerHeight - 340;
                const polyW = 180;
                const polyH = 200;

                ctx.save();
                ctx.fillStyle = '#ffffff';
                ctx.strokeStyle = '#64748b';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.rect(polyX, polyY, polyW, polyH);
                ctx.fill();
                ctx.stroke();

                // Draw miniature grid paper look
                ctx.strokeStyle = 'rgba(37, 99, 235, 0.05)';
                ctx.lineWidth = 1;
                for (let i = 10; i < polyW; i += 10) {
                    ctx.beginPath(); ctx.moveTo(polyX + i, polyY); ctx.lineTo(polyX + i, polyY + polyH); ctx.stroke();
                }
                for (let i = 10; i < polyH; i += 10) {
                    ctx.beginPath(); ctx.moveTo(polyX, polyY + i); ctx.lineTo(polyX + polyW, polyY + i); ctx.stroke();
                }

                ctx.fillStyle = '#1e293b';
                ctx.font = "bold 12px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText(currentLang === 'en' ? "Force Triangle" : "Triangle de forces", polyX + 15, polyY + 22);

                const sf = 5.0;
                const gravityVal = parseFloat(domElements.sliderGrav.value);
                const pMag = threeForcePlate.mass * (gravityVal / 9.81) * sf;
                const f1MagX = fLeftVector.x * (sf / 15);
                const f1MagY = fLeftVector.y * (sf / 15);
                const f2MagX = fRightVector.x * (sf / 15);
                const f2MagY = fRightVector.y * (sf / 15);

                const oX = polyX + polyW / 2 + 10;
                const oY = polyY + polyH / 2 - 20;

                // 1. Vector P (Green)
                const pEndX = oX;
                const pEndY = oY + pMag;
                drawArrow(ctx, oX, oY, pEndX, pEndY, '#16a34a', 2.5);
                ctx.fillStyle = '#16a34a';
                ctx.font = "bold 11px monospace";
                ctx.fillText("P", oX - 14, (oY + pEndY) / 2);

                // 2. Vector F1 (Purple)
                const f1EndX = pEndX + f1MagX;
                const f1EndY = pEndY + f1MagY;
                drawArrow(ctx, pEndX, pEndY, f1EndX, f1EndY, '#7c3aed', 2.5);
                ctx.fillStyle = '#7c3aed';
                ctx.fillText("F1", (pEndX + f1EndX) / 2 - 15, (pEndY + f1EndY) / 2 + 10);

                // 3. Vector F2 (Orange)
                drawArrow(ctx, f1EndX, f1EndY, oX, oY, '#ea580c', 2.5);
                ctx.fillStyle = '#ea580c';
                ctx.fillText("F2", (f1EndX + oX) / 2 + 10, (f1EndY + oY) / 2 - 5);

                ctx.fillStyle = '#16a34a';
                ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("Σ F = 0 (Fermé)", polyX + 22, polyY + polyH - 15);
                ctx.restore();
            }

            // Plaque des Moments
            const momentPlates = bodies.filter(b => b.label === 'moment_plate');
            momentPlates.forEach(plate => {
                const cx = plate.position.x;
                const cy = plate.position.y;
                const angle = plate.angle;

                ctx.save();
                ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
                ctx.setLineDash([4, 4]);
                ctx.lineWidth = 1.5;
                [40, 70, 100].forEach(r => {
                    ctx.beginPath();
                    ctx.arc(cx, cy, r, 0, Math.PI * 2);
                    ctx.stroke();
                });

                const cosAngle = Math.cos(angle);
                const sinAngle = Math.sin(angle);

                const p1World = { x: cx - 70 * cosAngle, y: cy - 70 * sinAngle };
                const p2World = { x: cx + 105 * cosAngle, y: cy + 105 * sinAngle };

                ctx.fillStyle = '#1e293b';
                ctx.beginPath();
                ctx.arc(p1World.x, p1World.y, 5, 0, Math.PI * 2);
                ctx.arc(p2World.x, p2World.y, 5, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#dc2626';
                ctx.beginPath();
                ctx.arc(cx, cy, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2.5;
                ctx.stroke();

                ctx.fillStyle = '#dc2626';
                ctx.font = "bold 15px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText('Δ', cx - 5, cy - 12);

                const massLeft = bodies.find(b => b.label === 'moment_mass_left');
                const massRight = bodies.find(b => b.label === 'moment_mass_right');
                
                let m1 = 0, m2 = 0;
                if (!domElements.sliderGrav) return;
                const gravityVal = parseFloat(domElements.sliderGrav.value);

                if (massLeft) {
                    const d1 = Math.abs(massLeft.position.x - cx) / 80;
                    const f1 = massLeft.mass * (gravityVal / 9.81) * 9.81;
                    m1 = -f1 * d1;

                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(massLeft.position.x, cy);
                    ctx.strokeStyle = '#ea580c';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([3, 3]);
                    ctx.stroke();
                    
                    ctx.fillStyle = '#ea580c';
                    ctx.font = "11px monospace";
                    ctx.fillText(`d1 = ${d1.toFixed(2)}m`, (cx + massLeft.position.x) / 2 - 20, cy - 6);
                }

                if (massRight) {
                    const d2 = Math.abs(massRight.position.x - cx) / 80;
                    const f2 = massRight.mass * (gravityVal / 9.81) * 9.81;
                    m2 = f2 * d2;

                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(massRight.position.x, cy);
                    ctx.strokeStyle = '#ea580c';
                    ctx.lineWidth = 2;
                    ctx.setLineDash([3, 3]);
                    ctx.stroke();

                    ctx.fillStyle = '#ea580c';
                    ctx.font = "11px monospace";
                    ctx.fillText(`d2 = ${d2.toFixed(2)}m`, (cx + massRight.position.x) / 2 - 20, cy - 6);
                }

                ctx.fillStyle = '#1e293b';
                ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText(`M1 = -F1 * d1 = ${m1.toFixed(2)} N.m`, cx - 210, cy + 245);
                ctx.fillText(`M2 = +F2 * d2 = +${m2.toFixed(2)} N.m`, cx + 45, cy + 245);

                const totalMoment = m1 + m2;
                ctx.font = "bold 15px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("Σ M_Δ = " + totalMoment.toFixed(2) + " N.m", cx - 70, cy + 270);

                if (Math.abs(totalMoment) < 0.05) {
                    ctx.fillStyle = '#16a34a';
                    ctx.font = "bold 14px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                    ctx.fillText("Equilibrium Achieved! 🎉", cx - 75, cy - 120);
                }
                ctx.restore();
            });

            // Surlignage de l'objet physique sélectionné au crayon rouge
            if (activeObject && Composite.allBodies(world).includes(activeObject)) {
                ctx.save();
                ctx.strokeStyle = '#dc2626'; 
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 4]); 
                ctx.beginPath();
                if (activeObject.circleRadius) {
                    ctx.arc(activeObject.position.x, activeObject.position.y, activeObject.circleRadius + 6, 0, Math.PI * 2);
                } else {
                    const boundsWidth = activeObject.bounds.max.x - activeObject.bounds.min.x;
                    const boundsHeight = activeObject.bounds.max.y - activeObject.bounds.min.y;
                    ctx.strokeRect(activeObject.position.x - boundsWidth / 2 - 4, activeObject.position.y - boundsHeight / 2 - 4, boundsWidth + 8, boundsHeight + 8);
                }
                ctx.stroke();
                ctx.restore();
            }

            // Dessin des vecteurs de forces (Poids P, Réaction Support R, Tension T, Vitesse V)
            bodies.forEach(body => {
                if(body.isStatic || body.label === 'two_force_plate' || body.label === 'three_force_plate') return;

                const startX = body.position.x;
                const startY = body.position.y;

                if (!domElements.sliderGrav) return;
                const gravityVal = parseFloat(domElements.sliderGrav.value);
                const weightMag = body.mass * (gravityVal / 9.81) * 20; 
                drawArrow(ctx, startX, startY, startX, startY + weightMag, '#16a34a', 3);
                ctx.fillStyle = '#16a34a';
                ctx.font = "bold 12px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                ctx.fillText("P", startX + 5, startY + weightMag + 12);

                const vScale = 4;
                const speed = Math.sqrt(body.velocity.x**2 + body.velocity.y**2);
                if (speed > 0.1) {
                    drawArrow(ctx, startX, startY, startX + body.velocity.x * vScale, startY + body.velocity.y * vScale, '#2563eb', 3);
                    ctx.fillStyle = '#2563eb';
                    ctx.font = "bold 12px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                    ctx.fillText("V", startX + body.velocity.x * vScale + 5, startY + body.velocity.y * vScale + 5);
                }

                let hasContact = false;
                let contactNormal = { x: 0, y: -1 }; 

                pairs.forEach(pair => {
                    if (pair && pair.isActive && (pair.bodyA === body || pair.bodyB === body)) {
                        let normal = pair.collision.normal;
                        if (pair.bodyB === body) {
                            normal = Vector.neg(normal);
                        }
                        contactNormal = normal; 
                        hasContact = true;
                    }
                });

                if (hasContact) {
                    const normalForceMag = Math.abs(weightMag * contactNormal.y);
                    const rnX = contactNormal.x * normalForceMag;
                    const rnY = contactNormal.y * normalForceMag;

                    const mu = parseFloat(domElements.sliderFric.value) || 0;
                    const tangentX = -contactNormal.y;
                    const tangentY = contactNormal.x;
                    const vTangent = body.velocity.x * tangentX + body.velocity.y * tangentY;

                    let rtX = 0;
                    let rtY = 0;

                    if (Math.abs(vTangent) > 0.1) {
                        const slideDir = vTangent > 0 ? 1 : -1;
                        const dynamicFriction = mu * normalForceMag;
                        rtX = -slideDir * tangentX * dynamicFriction;
                        rtY = -slideDir * tangentY * dynamicFriction;
                    } else {
                        const downhillGravityX = -contactNormal.y * (weightMag * contactNormal.x);
                        const downhillGravityY = contactNormal.x * (weightMag * contactNormal.y);
                        const neededFriction = Math.sqrt(downhillGravityX**2 + downhillGravityY**2);
                        const maxStaticFriction = mu * normalForceMag;

                        if (neededFriction <= maxStaticFriction && neededFriction > 0.01) {
                            rtX = -downhillGravityX;
                            rtY = downhillGravityY;
                        } else if (neededFriction > maxStaticFriction) {
                            const slideDir = contactNormal.x > 0 ? -1 : 1;
                            rtX = slideDir * tangentX * maxStaticFriction;
                            rtY = slideDir * tangentY * maxStaticFriction;
                        }
                    }

                    ctx.save();
                    ctx.setLineDash([3, 3]);
                    drawArrow(ctx, startX, startY, startX + rnX, startY + rnY, '#7c3aed', 2);
                    ctx.fillStyle = '#7c3aed';
                    ctx.font = "bold 11px monospace";
                    ctx.fillText("RN", startX + rnX + 5, startY + rnY - 5);
                    ctx.restore();

                    if (mu > 0 && (Math.abs(rtX) > 0.1 || Math.abs(rtY) > 0.1)) {
                        ctx.save();
                        ctx.setLineDash([3, 3]);
                        drawArrow(ctx, startX, startY, startX + rtX, startY + rtY, '#7c3aed', 2);
                        ctx.fillStyle = '#7c3aed';
                        ctx.font = "bold 11px monospace";
                        ctx.fillText("RT (f)", startX + rtX + 5, startY + rtY - 5);
                        ctx.restore();
                    }

                    const rx = rnX + rtX;
                    const ry = rnY + rtY;
                    drawArrow(ctx, startX, startY, startX + rx, startY + ry, '#dc2626', 3.5);
                    ctx.fillStyle = '#dc2626';
                    ctx.font = "bold 13px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                    ctx.fillText("R", startX + rx + 5, startY + ry - 8);
                }

                constraints.forEach(c => {
                    if (c && c.label === 'spring_constraint' && c.bodyB && c.bodyB === body) {
                        const anchorY = c.pointA.y;
                        const dy = startY - anchorY;
                        const elongation = dy - 100;
                        const tensionForceY = -elongation * c.stiffness * 25;
                        drawArrow(ctx, startX, startY, startX, startY + tensionForceY, '#ea580c', 3);
                        ctx.fillStyle = '#ea580c';
                        ctx.font = "bold 12px 'Chalkboard SE', 'Comic Sans MS', cursive, sans-serif";
                        ctx.fillText("T", startX + 5, startY + tensionForceY - 5);
                    }
                });
            });
        });

        // --- 10. Handlers de collisions ---
        Matter.Events.on(engine, 'collisionStart', (event) => {
            event.pairs.forEach(pair => {
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;
                
                if ((bodyA && !bodyA.isStatic) || (bodyB && !bodyB.isStatic)) {
                    const speed = Math.max(
                        Vector.magnitude(bodyA.velocity),
                        Vector.magnitude(bodyB.velocity)
                    );
                    AudioSys.playImpact(speed);
                }
            });
        });

        // --- 11. ÉLECTRICITÉ (SANDBOX PREMIUM AVEC POLARITÉS ET FILS INTERACTIFS) ---
        function openElectricityView() {
            AudioSys.playTick(1000, 0.1);
            document.getElementById('main-menu-page').style.display = 'none';
            document.getElementById('electricity-lab-view').style.display = 'block';
            document.getElementById('elec-sidebar')?.classList.add('open');
            checkCircuitState();
        }

        function returnToMainMenuFromElec() {
            AudioSys.playTick(600, 0.08);
            closeProperties();
            closeElecSettings();
            closeElectricLearning();
            document.getElementById('electricity-lab-view').style.display = 'none';
            document.getElementById('main-menu-page').style.display = 'flex';
            document.getElementById('elec-sidebar')?.classList.remove('open');
        }

        function toggleElectricitySidebar() {
            AudioSys.playTick(800, 0.05);
            document.getElementById('elec-sidebar')?.classList.toggle('open');
        }

        // Dictionnaire d'icônes vectorielles SVG de type croquis haut de gamme avec des traits fins (stroke-width: 1.8)
        const elecSVGs = {
            generator: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <rect x="5" y="5" width="50" height="30" rx="6" fill="rgba(37,99,235,0.03)"/>
                    <line x1="22" y1="20" x2="38" y2="20" stroke-width="2.5"/>
                    <line x1="30" y1="12" x2="30" y2="28" stroke-width="2.5"/>
                </svg>`,
            lamp: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <circle cx="30" cy="20" r="14" class="lamp-filament-bg" fill="rgba(234,179,8,0.02)"/>
                    <line x1="20" y1="10" x2="40" y2="30" stroke="var(--danger)"/>
                    <line x1="20" y1="30" x2="40" y2="10" stroke="var(--danger)"/>
                    <circle cx="30" cy="20" r="14" style="stroke:var(--text); stroke-width:1.8;"/>
                </svg>`,
            resistor: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <rect x="12" y="12" width="36" height="16" rx="4" fill="rgba(0,0,0,0.02)"/>
                    <!-- Bandes de couleur de résistance classique de laboratoire -->
                    <line x1="20" y1="12" x2="20" y2="28" stroke="var(--danger)" stroke-width="2.5"/>
                    <line x1="28" y1="12" x2="28" y2="28" stroke="var(--accent)" stroke-width="2.5"/>
                    <line x1="36" y1="12" x2="36" y2="28" stroke="var(--success)" stroke-width="2.5"/>
                </svg>`,
            switch: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <circle cx="18" cy="20" r="3" fill="var(--text)"/>
                    <circle cx="42" cy="20" r="3" fill="var(--text)"/>
                    <line class="switch-lever" x1="20" y1="19" x2="40" y2="8" stroke="var(--text)" stroke-width="2.5"/>
                </svg>`,
            ammeter: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <circle cx="30" cy="20" r="14" fill="rgba(37,99,235,0.03)"/>
                    <text x="30" y="25" text-anchor="middle" font-size="16" fill="var(--accent)" stroke="none" font-family="monospace" font-weight="bold">A</text>
                </svg>`,
            voltmeter: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <circle cx="30" cy="20" r="14" fill="rgba(22,163,74,0.03)"/>
                    <text x="30" y="25" text-anchor="middle" font-size="16" fill="var(--success)" stroke="none" font-family="monospace" font-weight="bold">V</text>
                </svg>`,
            fuse: `
                <svg width="45" height="30" viewBox="0 0 60 40" style="fill:none; stroke:var(--text); stroke-width:1.8; stroke-linecap:round;">
                    <line x1="5" y1="20" x2="14" y2="20"/><rect x="14" y="13" width="32" height="14" rx="6" fill="rgba(234,88,12,0.04)"/>
                    <line x1="46" y1="20" x2="55" y2="20"/><path d="M18 20 H42" stroke="var(--danger)"/>
                </svg>`
        };
    
    
    


        // --- Electrical Editor Core: components, routing, selection, cleanup ---
        const ELECTRIC_GRID = 12;
        const WIRE_SNAP_DISTANCE = 38;
        const WIRE_INSERT_DISTANCE = 18;
        let selectedWireId = null;
        let selectedComponentId = null;
        let contextTarget = null;
        let dragInsertPreview = null;
        let elecHistory = [];
        let elecHistoryIndex = -1;
        let isRestoringCircuit = false;
        let selectedComponentIds = new Set();
        let gridSnapEnabled = true;
        let currentFlowEnabled = true;
        let realisticModeEnabled = false;
        let elecCamera = { x: 0, y: 0, zoom: 1 };
        let latestElectricalModel = null;
        let electricEnergyStartedAt = performance.now();
        let electricLearning = { mode: null, mission: null, achievements: [] };
        let elecSpacePressed = false;
        let junctionPauseHintShown = false;
        const ELECTRIC_STORAGE_KEY = 'atlasPhysicsElectricCircuitV2';

        function createElectricComponent(type, options = {}) {
            if (type === 'generator' && !isRestoringCircuit && elecComponents.some(c => c.type === 'generator')) {
                showElecToast('A generator already exists. Select it to edit its voltage.', 'error');
                selectComponent(elecComponents.find(c => c.type === 'generator').id);
                return null;
            }
            AudioSys.playWhoosh();
            const id = options.id || ('elec_comp_' + Date.now() + '_' + Math.floor(Math.random() * 1000));
            const compEl = document.createElement('div');
            const properties = options.properties || getDefaultComponentProperties(type);
            compEl.className = 'elec-placed-component';
            compEl.id = id;
            compEl.tabIndex = 0;
            compEl.setAttribute('role', 'button');
            const hasProperties = componentHasEditableProperties(type);
            compEl.setAttribute('aria-label', hasProperties ? `${type} component. Drag to move; double click for properties.` : `${type} component. Drag to move.`);
            const defaultX = Math.min(560, Math.max(500, window.innerWidth * .42)) + (elecComponents.length % 3) * 150;
            const defaultY = 210 + Math.floor(elecComponents.length / 3) * 126;
            compEl.style.left = snapToGrid(options.x ?? defaultX) + 'px';
            compEl.style.top = snapToGrid(options.y ?? defaultY) + 'px';

            const componentTitles = {
                generator: "Générateur CC (12V)",
                lamp: "Lampe Incand.",
                resistor: "Résistance 100Ω",
                switch: "Interrupteur (K)",
                ammeter: "Ampèremètre (A)",
                voltmeter: "Voltmètre (V)",
                fuse: "Fusible"
            };

            compEl.innerHTML = `
                <button class="rotate-btn" type="button" title="Rotate" aria-label="Rotate ${type}">↻</button>
                <span class="elec-polarity minus">-</span>
                <span class="elec-polarity plus">+</span>
                <span class="elec-node" role="button" tabindex="0" aria-label="Terminal A of ${type}" data-comp="${id}" data-terminal="A" style="position: absolute; left: -6px; top: 50%; transform: translateY(-50%); z-index: 10;"></span>
                <span class="elec-node" role="button" tabindex="0" aria-label="Terminal B of ${type}" data-comp="${id}" data-terminal="B" style="position: absolute; right: -6px; top: 50%; transform: translateY(-50%); z-index: 10;"></span>
                ${elecSVGs[type] || elecSVGs.resistor}
                <div class="elec-component-title">${componentTitles[type] || type}</div>
            `;

            document.getElementById('elec-scene').appendChild(compEl);
            const component = { id, type, state: options.state || (type === 'switch' ? 'off' : 'on'), element: compEl, properties };
            elecComponents.push(component);
            applyComponentRotation(component);
            bindComponentEvents(component);
            setupNodeListeners();
            updateElectricWires();
            checkCircuitState();
            pushCircuitHistory();
            saveCircuitState();
            return component;
        }

        function getDefaultComponentProperties(type) {
            const defaults = {
                generator: { voltage: 12, rotation: 0, maxCurrent: 5 },
                lamp: { resistance: 60, power: 2.4, rotation: 0, maxPower: 5, burned: false },
                resistor: { resistance: 100, rotation: 0, maxPower: 10, burned: false },
                switch: { rotation: 0 },
                ammeter: { resistance: 0.1, rotation: 0, maxCurrent: 10, burned: false },
                voltmeter: { resistance: 1000000, rotation: 0, maxVoltage: 600, burned: false },
                fuse: { resistance: 0.05, rotation: 0, maxCurrent: 1, burned: false }
            };
            return { ...(defaults[type] || { rotation: 0 }) };
        }

        function bindComponentEvents(component) {
            const el = component.element;
            makeElementDraggable(el);
            el.querySelectorAll('.elec-node').forEach(node => {
                const activateTerminal = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    AudioSys.playTick(900, .05);
                    const endpoint = makeTerminalEndpoint(node);
                    if (!selectedNode) setSelectedEndpoint(endpoint);
                    else finishWireToEndpoint(endpoint);
                };
                node.onclick = activateTerminal;
                node.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') activateTerminal(e); };
            });
            el.querySelector('.rotate-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                rotateComponent(component.id);
            });
            el.addEventListener('click', (e) => {
                if (e.target.classList.contains('elec-node')) return;
                selectComponent(component.id, e.shiftKey || e.metaKey || e.ctrlKey);
            });
            el.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                if (componentHasEditableProperties(component.type)) openComponentPropertiesSafe(component.id);
            });
            el.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                selectComponent(component.id);
                showElecContextMenu(e.clientX, e.clientY, { type: 'component', id: component.id });
            });
        }

        function makeElementDraggable(el) {
            let startX = 0, startY = 0, moved = false, originalPositions = new Map();
            el.onmousedown = dragMouseDown;

            function dragMouseDown(e) {
                if (e.target.classList.contains('elec-node') || e.target.classList.contains('switch-lever') || e.target.closest('.rotate-btn')) return;
                e.preventDefault();
                if (!selectedComponentIds.has(el.id)) selectComponent(el.id, e.shiftKey || e.metaKey || e.ctrlKey);
                startX = e.clientX;
                startY = e.clientY;
                originalPositions = new Map([...selectedComponentIds].map(id => {
                    const component = elecComponents.find(c => c.id === id);
                    return [id, { x: component?.element.offsetLeft || 0, y: component?.element.offsetTop || 0 }];
                }));
                moved = false;
                document.addEventListener('mousemove', elementDrag);
                document.addEventListener('mouseup', closeDragElement);
            }

            function elementDrag(e) {
                e.preventDefault();
                moved = true;
                const dx = (e.clientX - startX) / elecCamera.zoom;
                const dy = (e.clientY - startY) / elecCamera.zoom;
                originalPositions.forEach((origin, id) => {
                    const component = elecComponents.find(c => c.id === id);
                    if (!component) return;
                    component.element.style.left = snapToGrid(Math.max(0, origin.x + dx)) + 'px';
                    component.element.style.top = snapToGrid(Math.max(0, origin.y + dy)) + 'px';
                });
                if (selectedComponentIds.size === 1) updateDragInsertPreview(el.id);
                updateElectricWires();
            }

            function closeDragElement() {
                document.removeEventListener('mousemove', elementDrag);
                document.removeEventListener('mouseup', closeDragElement);
                if (moved && dragInsertPreview && dragInsertPreview.componentId === el.id && dragInsertPreview.valid) {
                    insertComponentIntoWire(el.id, dragInsertPreview.wireId, dragInsertPreview.point);
                }
                clearDragInsertPreview();
                updateElectricWires();
                checkCircuitState();
                pushCircuitHistory();
                saveCircuitState();
                AudioSys.playTick(500, 0.03);
            }
        }

        function snapToGrid(value) { return gridSnapEnabled ? Math.round(value / ELECTRIC_GRID) * ELECTRIC_GRID : Math.round(value); }

        function makeTerminalEndpoint(node) { return { kind: 'terminal', comp: node.getAttribute('data-comp'), term: node.getAttribute('data-terminal'), node }; }
        function makeJunctionEndpoint(junction) { return { kind: 'junction', id: junction.id }; }
        function getEndpointKey(endpoint) {
            if (!endpoint) return '';
            if (endpoint.kind === 'junction') return endpoint.id;
            return endpoint.comp + '_' + endpoint.term;
        }

        function getEndpointPosition(endpoint, workspaceRect) {
            if (!endpoint) return { x: 0, y: 0 };
            if (endpoint.kind === 'junction') {
                const junction = elecJunctions.find(j => j.id === endpoint.id);
                return junction ? { x: junction.x, y: junction.y } : { x: 0, y: 0 };
            }
            const component = elecComponents.find(c => c.id === endpoint.comp);
            if (!component?.element) return { x: 0, y: 0 };
            const width = component.element.offsetWidth || 110;
            const height = component.element.offsetHeight || 72;
            const centerX = component.element.offsetLeft + width / 2;
            const centerY = component.element.offsetTop + height / 2;
            const side = endpoint.term === 'A' ? -1 : 1;
            const angle = ((component.properties.rotation || 0) * Math.PI) / 180;
            return {
                x: centerX + Math.cos(angle) * width * .5 * side,
                y: centerY + Math.sin(angle) * width * .5 * side
            };
        }

        function getTerminalEndpoint(compId, term) {
            const node = document.querySelector(`.elec-node[data-comp="${compId}"][data-terminal="${term}"]`);
            return node ? makeTerminalEndpoint(node) : { kind: 'terminal', comp: compId, term };
        }

        function setSelectedEndpoint(endpoint) {
            clearSelectedEndpoint();
            selectedNode = endpoint;
            currentWirePoints = [];
            isWireDrawing = true;
            if (endpoint.kind === 'terminal' && endpoint.node) endpoint.node.classList.add('selected');
            selectedWireId = null;
            updateElectricWires();
        }

        function clearSelectedEndpoint() {
            if (selectedNode && selectedNode.kind === 'terminal' && selectedNode.node) selectedNode.node.classList.remove('selected');
            selectedNode = null;
            currentWirePoints = [];
            isWireDrawing = false;
        }

        function isValidWireConnection(from, to) {
            if (!from || !to) return false;
            if (getEndpointKey(from) === getEndpointKey(to)) return false;
            if (from.kind === 'terminal' && to.kind === 'terminal' && from.comp === to.comp) return false;
            return true;
        }

        function wireExists(from, to) {
            const a = getEndpointKey(from), b = getEndpointKey(to);
            return elecWires.some(w => {
                const wa = getEndpointKey(w.fromEndpoint || { kind: 'terminal', comp: w.fromComp, term: w.fromTerm });
                const wb = getEndpointKey(w.toEndpoint || { kind: 'terminal', comp: w.toComp, term: w.toTerm });
                return (wa === a && wb === b) || (wa === b && wb === a);
            });
        }

        function finishWireToEndpoint(endpoint) {
            if (!isValidWireConnection(selectedNode, endpoint) || wireExists(selectedNode, endpoint)) {
                showElecToast('Invalid or duplicate connection. Choose a different compatible terminal.', 'error');
                AudioSys.playTick(180, .12, 'sawtooth');
                updateElectricWires();
                return;
            }
            elecWires.push(createWireRecord(selectedNode, endpoint, currentWirePoints));
            clearSelectedEndpoint();
            AudioSys.playSuccess();
            updateElectricWires();
            checkCircuitState();
            pushCircuitHistory();
            saveCircuitState();
        }

        function createWireRecord(fromEndpoint, toEndpoint, points = []) {
            return {
                id: (crypto.randomUUID ? crypto.randomUUID() : 'wire_' + Date.now() + '_' + Math.floor(Math.random() * 1000)),
                fromEndpoint: cleanEndpoint(fromEndpoint),
                toEndpoint: cleanEndpoint(toEndpoint),
                fromComp: fromEndpoint.comp,
                fromTerm: fromEndpoint.term,
                toComp: toEndpoint.comp,
                toTerm: toEndpoint.term,
                fromNode: fromEndpoint.node,
                toNode: toEndpoint.node,
                points: points.map(pt => ({ x: snapToGrid(pt.x), y: snapToGrid(pt.y) })),
                junctionIds: [],
                selected: false,
                currentDirection: 1
            };
        }

        function cleanEndpoint(endpoint) {
            if (endpoint.kind === 'junction') return { kind: 'junction', id: endpoint.id };
            return { kind: 'terminal', comp: endpoint.comp, term: endpoint.term };
        }

        function findJunctionNear(x, y, radius = WIRE_SNAP_DISTANCE / 2) {
            return elecJunctions.find(j => Math.hypot(j.x - x, j.y - y) <= radius);
        }

        function createWireJunction(x, y, wireIdOrIdx = null) {
            const sx = snapToGrid(x), sy = snapToGrid(y);
            const existing = findJunctionNear(sx, sy, 10);
            if (existing) return existing;
            const junction = { id: 'elec_junction_' + Date.now() + '_' + Math.floor(Math.random() * 10000), x: sx, y: sy };
            elecJunctions.push(junction);
            const wireIndex = typeof wireIdOrIdx === 'number' ? wireIdOrIdx : elecWires.findIndex(w => w.id === wireIdOrIdx);
            if (wireIndex >= 0) {
                const source = elecWires[wireIndex];
                elecWires.splice(wireIndex, 1,
                    createWireRecord(source.fromEndpoint, makeJunctionEndpoint(junction)),
                    createWireRecord(makeJunctionEndpoint(junction), source.toEndpoint));
            }
            return junction;
        }

        function attachJunctionToWire(junctionId, wireIdOrIdx) {
            if (wireIdOrIdx === null || wireIdOrIdx === undefined) return;
            const wire = typeof wireIdOrIdx === 'number' ? elecWires[wireIdOrIdx] : elecWires.find(w => w.id === wireIdOrIdx);
            if (!wire) return;
            if (!wire.junctionIds) wire.junctionIds = [];
            if (!wire.junctionIds.includes(junctionId)) wire.junctionIds.push(junctionId);
        }

        function setupNodeListeners() {
            document.querySelectorAll('.elec-placed-component').forEach(compEl => {
                const config = elecComponents.find(c => c.id === compEl.id);
                if (!config || config.type !== 'switch') return;
                compEl.onclick = function(e) {
                    if (e.target.classList.contains('elec-node') || e.target.closest('.rotate-btn')) return;
                    AudioSys.playTick(400, 0.06);
                    toggleSwitch(config);
                };
            });
        }

        function toggleSwitch(config) {
            const lever = config.element.querySelector('.switch-lever');
            config.state = config.state === 'off' ? 'on' : 'off';
            if (lever) {
                lever.style.transition = 'all 0.18s ease';
                lever.setAttribute('x1', '20');
                lever.setAttribute('y1', '19');
                lever.setAttribute('x2', '40');
                lever.setAttribute('y2', config.state === 'on' ? '20' : '8');
            }
            checkCircuitState();
            pushCircuitHistory();
            saveCircuitState();
        }

        function routeManhattan(start, end, waypoints = []) {
            const points = [start, ...waypoints, end];
            const routed = [points[0]];
            for (let i = 1; i < points.length; i++) {
                const prev = routed[routed.length - 1];
                const next = points[i];
                if (Math.abs(prev.x - next.x) < 0.5 || Math.abs(prev.y - next.y) < 0.5) routed.push(next);
                else if (waypoints.length === 0 && Math.abs(next.x - prev.x) > 70) {
                    const midX = snapToGrid((prev.x + next.x) / 2);
                    routed.push({ x: midX, y: prev.y }, { x: midX, y: next.y }, next);
                } else if (Math.abs(next.x - prev.x) >= Math.abs(next.y - prev.y)) {
                    routed.push({ x: next.x, y: prev.y }, next);
                } else routed.push({ x: prev.x, y: next.y }, next);
            }
            return routed.filter((point, index, list) => {
                if (index === 0 || index === list.length - 1) return true;
                const a = list[index - 1], c = list[index + 1];
                return !((Math.abs(a.x - point.x) < .5 && Math.abs(point.x - c.x) < .5) || (Math.abs(a.y - point.y) < .5 && Math.abs(point.y - c.y) < .5));
            });
        }

        function pointsToPath(points) {
            if (!points.length) return '';
            return 'M ' + points.map(pt => `${pt.x} ${pt.y}`).join(' L ');
        }

        function updateElectricWires(model = null) {
            const svg = document.getElementById('elec-wires-svg');
            const workspace = document.getElementById('elec-workspace');
            if (!svg || !workspace) return;
            const workspaceRect = workspace.getBoundingClientRect();
            svg.innerHTML = '';
            const poweredWireIds = getPoweredWireIds(model);

            elecWires.forEach(wire => {
                const start = getEndpointPosition(wire.fromEndpoint || { kind: 'terminal', comp: wire.fromComp, term: wire.fromTerm }, workspaceRect);
                const end = getEndpointPosition(wire.toEndpoint || { kind: 'terminal', comp: wire.toComp, term: wire.toTerm }, workspaceRect);
                const routed = routeManhattan(start, end, wire.points || []);
                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', pointsToPath(routed));
                path.setAttribute('fill', 'none');
                path.setAttribute('stroke', '#eab308');
                path.setAttribute('stroke-width', selectedWireId === wire.id ? '6' : '4');
                path.setAttribute('stroke-linecap', 'round');
                path.setAttribute('stroke-linejoin', 'round');
                path.classList.add('elec-wire-path');
                if (selectedWireId === wire.id) path.classList.add('selected');
                if (poweredWireIds.has(wire.id)) path.classList.add('powered');
                path.style.pointerEvents = 'stroke';
                path.style.cursor = 'pointer';
                path.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (selectedNode) {
                        const pt = clientToWorkspace(e.clientX, e.clientY);
                        const junction = createWireJunction(pt.x, pt.y, wire.id);
                        finishWireToEndpoint(makeJunctionEndpoint(junction));
                    } else selectWire(wire.id);
                };
                path.oncontextmenu = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWire(wire.id);
                    showElecContextMenu(e.clientX, e.clientY, { type: 'wire', id: wire.id });
                };
                svg.appendChild(path);
                drawWireHandles(svg, wire);
                if (currentFlowEnabled && poweredWireIds.has(wire.id)) drawCurrentAnimation(svg, routed, wire.currentDirection || 1, wire.currentMagnitude || model?.totalCurrent || 0);
            });

            elecJunctions.forEach(junction => drawJunction(svg, junction));
            drawActiveWirePreview(svg, workspaceRect);
        }

        function drawWireHandles(svg, wire) {
            if (selectedWireId !== wire.id) return;
            let handlePoints = wire.points || [];
            if (!handlePoints.length) {
                const routed = routeManhattan(getEndpointPosition(wire.fromEndpoint), getEndpointPosition(wire.toEndpoint), []);
                handlePoints = routed.slice(1, -1).filter((_, index) => index % 2 === 0).slice(0, 1);
            }
            handlePoints.forEach((pt, idx) => {
                const handle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                handle.setAttribute('cx', pt.x);
                handle.setAttribute('cy', pt.y);
                handle.setAttribute('r', '5');
                handle.setAttribute('fill', '#ffffff');
                handle.setAttribute('stroke', selectedWireId === wire.id ? 'var(--accent)' : 'var(--text)');
                handle.setAttribute('stroke-width', '1.8');
                handle.style.cursor = 'move';
                handle.style.pointerEvents = 'auto';
                handle.onmousedown = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWire(wire.id);
                    if (!wire.points?.length) wire.points = [{ x: pt.x, y: pt.y }];
                    const pointIndex = Math.min(idx, wire.points.length - 1);
                    const onMove = (moveEvent) => {
                        const p = clientToWorkspace(moveEvent.clientX, moveEvent.clientY);
                        wire.points[pointIndex] = { x: snapToGrid(p.x), y: snapToGrid(p.y) };
                        updateElectricWires();
                    };
                    const onUp = () => {
                        document.removeEventListener('mousemove', onMove);
                        document.removeEventListener('mouseup', onUp);
                        checkCircuitState();
                        pushCircuitHistory();
                        saveCircuitState();
                    };
                    document.addEventListener('mousemove', onMove);
                    document.addEventListener('mouseup', onUp);
                };
                svg.appendChild(handle);
            });
        }

        function drawJunction(svg, junction) {
            const marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            const isSelected = selectedNode && selectedNode.kind === 'junction' && selectedNode.id === junction.id;
            marker.setAttribute('cx', junction.x);
            marker.setAttribute('cy', junction.y);
            marker.setAttribute('r', isSelected ? '7' : '5.5');
            marker.setAttribute('fill', isSelected ? 'var(--success)' : '#ffffff');
            marker.setAttribute('stroke', '#eab308');
            marker.setAttribute('stroke-width', '2.5');
            marker.classList.add('elec-junction-dot');
            marker.style.cursor = 'crosshair';
            marker.style.pointerEvents = 'auto';
            marker.onclick = (e) => {
                e.stopPropagation();
                const endpoint = makeJunctionEndpoint(junction);
                if (!selectedNode) setSelectedEndpoint(endpoint);
                else finishWireToEndpoint(endpoint);
            };
            svg.appendChild(marker);
        }

        function drawActiveWirePreview(svg, workspaceRect) {
            if (!selectedNode) return;
            const start = getEndpointPosition(selectedNode, workspaceRect);
            const snap = findSnapEndpoint(currentMousePos.x, currentMousePos.y);
            const end = snap ? getEndpointPosition(snap, workspaceRect) : currentMousePos;
            const routed = routeManhattan(start, end, currentWirePoints || []);
            document.querySelectorAll('.elec-node.snap-candidate,.elec-node.snap-invalid').forEach(node => node.classList.remove('snap-candidate', 'snap-invalid'));
            if (snap?.kind === 'terminal') {
                const targetNode = document.querySelector(`.elec-node[data-comp="${snap.comp}"][data-terminal="${snap.term}"]`);
                targetNode?.classList.add(isValidWireConnection(selectedNode, snap) && !wireExists(selectedNode, snap) ? 'snap-candidate' : 'snap-invalid');
            }
            const preview = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            preview.setAttribute('d', pointsToPath(routed));
            preview.setAttribute('fill', 'none');
            preview.setAttribute('stroke', snap ? (isValidWireConnection(selectedNode, snap) && !wireExists(selectedNode, snap) ? '#16a34a' : '#dc2626') : '#eab308');
            preview.setAttribute('stroke-width', '3');
            preview.setAttribute('stroke-linecap', 'round');
            preview.setAttribute('stroke-linejoin', 'round');
            preview.classList.add('elec-wire-preview');
            svg.appendChild(preview);
        }

        function drawCurrentAnimation(svg, routed, direction, current) {
            const pathData = pointsToPath(routed);
            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('r', String(Math.min(4, 2.2 + Math.sqrt(Math.abs(current)) * .45)));
            dot.setAttribute('fill', '#fff7ad');
            dot.classList.add('elec-current-dot');
            const motion = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
            motion.setAttribute('dur', `${Math.max(.35, Math.min(3.5, 2.2 / Math.sqrt(Math.abs(current) + .03)))}s`);
            motion.setAttribute('repeatCount', 'indefinite');
            motion.setAttribute('path', pathData);
            motion.setAttribute('keyPoints', direction > 0 ? '0;1' : '1;0');
            motion.setAttribute('keyTimes', '0;1');
            motion.setAttribute('calcMode', 'linear');
            dot.appendChild(motion);
            svg.appendChild(dot);
            for (let i = 1; i < routed.length; i++) {
                const a = routed[i - 1], b = routed[i];
                const dx = (b.x - a.x) * direction, dy = (b.y - a.y) * direction;
                if (Math.hypot(dx, dy) < 42) continue;
                const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                arrow.setAttribute('d', 'M -6 -4 L 6 0 L -6 4 Z');
                arrow.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`);
                arrow.classList.add('elec-current-arrow');
                svg.appendChild(arrow);
            }
        }

        function getPoweredWireIds(model) {
            const powered = new Set();
            if (!model || !model.closed || model.shortCircuit) return powered;
            elecWires.forEach(wire => { if ((wire.currentMagnitude || 0) > .0005) powered.add(wire.id); });
            return powered;
        }

        function clientToWorkspace(clientX, clientY) {
            const rect = document.getElementById('elec-workspace').getBoundingClientRect();
            return {
                x: (clientX - rect.left - elecCamera.x) / elecCamera.zoom,
                y: (clientY - rect.top - elecCamera.y) / elecCamera.zoom
            };
        }

        function findSnapEndpoint(x, y) {
            let best = null;
            document.querySelectorAll('.elec-node').forEach(node => {
                const pt = getEndpointPosition(makeTerminalEndpoint(node));
                const d = Math.hypot(pt.x - x, pt.y - y);
                if (d <= WIRE_SNAP_DISTANCE / elecCamera.zoom && (!best || d < best.d)) best = { d, endpoint: makeTerminalEndpoint(node) };
            });
            elecJunctions.forEach(j => {
                const d = Math.hypot(j.x - x, j.y - y);
                if (d <= WIRE_SNAP_DISTANCE / elecCamera.zoom && (!best || d < best.d)) best = { d, endpoint: makeJunctionEndpoint(j) };
            });
            return best ? best.endpoint : null;
        }

        function selectComponent(id, additive = false) {
            if (!additive) selectedComponentIds.clear();
            if (additive && selectedComponentIds.has(id)) selectedComponentIds.delete(id);
            else selectedComponentIds.add(id);
            selectedComponentId = selectedComponentIds.size === 1 ? [...selectedComponentIds][0] : null;
            selectedWireId = null;
            document.querySelectorAll('.elec-placed-component').forEach(el => {
                const selected = selectedComponentIds.has(el.id);
                el.classList.toggle('selected', selected && selectedComponentIds.size === 1);
                el.classList.toggle('multi-selected', selected && selectedComponentIds.size > 1);
            });
            updateElectricWires();
        }

        function selectWire(id) {
            selectedWireId = id;
            selectedComponentId = null;
            selectedComponentIds.clear();
            document.querySelectorAll('.elec-placed-component').forEach(el => el.classList.remove('selected', 'multi-selected'));
            updateElectricWires();
        }

        function clearSelection() {
            selectedWireId = null;
            selectedComponentId = null;
            selectedComponentIds.clear();
            clearSelectedEndpoint();
            document.querySelectorAll('.elec-placed-component').forEach(el => el.classList.remove('selected', 'multi-selected'));
            hideElecContextMenu();
            updateElectricWires();
        }

        function deleteSelectedElectricalItem() {
            const componentIds = [...selectedComponentIds];
            if (componentIds.length) componentIds.forEach(id => deleteElectricalComponent(id, false));
            else if (selectedWireId) deleteWire(selectedWireId);
            if (componentIds.length) {
                selectedComponentIds.clear();
                cleanupElectricalGraph();
                checkCircuitState();
                pushCircuitHistory();
                saveCircuitState();
            }
        }

        function deleteElectricalComponent(id, commit = true) {
            const idx = elecComponents.findIndex(c => c.id === id);
            if (idx === -1) return;
            const comp = elecComponents[idx];
            elecWires = elecWires.filter(w => w.fromComp !== id && w.toComp !== id && w.fromEndpoint?.comp !== id && w.toEndpoint?.comp !== id);
            comp.element.remove();
            elecComponents.splice(idx, 1);
            selectedComponentId = null;
            selectedComponentIds.delete(id);
            cleanupElectricalGraph();
            AudioSys.playDelete();
            if (commit) {
                checkCircuitState();
                pushCircuitHistory();
                saveCircuitState();
            }
        }

        function deleteWire(id) {
            elecWires = elecWires.filter(w => w.id !== id);
            selectedWireId = null;
            cleanupElectricalGraph();
            AudioSys.playDelete();
            checkCircuitState();
            pushCircuitHistory();
            saveCircuitState();
        }

        function cleanupElectricalGraph() {
            const usedJunctions = new Set();
            elecWires.forEach(w => {
                if (w.fromEndpoint?.kind === 'junction') usedJunctions.add(w.fromEndpoint.id);
                if (w.toEndpoint?.kind === 'junction') usedJunctions.add(w.toEndpoint.id);
                (w.junctionIds || []).forEach(id => usedJunctions.add(id));
            });
            elecJunctions = elecJunctions.filter(j => usedJunctions.has(j.id));
            updateElectricWires();
        }

        function showElecContextMenu(x, y, target) {
            contextTarget = target;
            const menu = document.getElementById('elec-context-menu');
            if (!menu) return;
            menu.style.display = 'block';
            const component = target.type === 'component' ? elecComponents.find(item => item.id === target.id) : null;
            const propertiesItem = menu.querySelector('[data-action="properties"]');
            const rotateItem = menu.querySelector('[data-action="rotate"]');
            if (propertiesItem) {
                const canEditProperties = !!component && componentHasEditableProperties(component.type);
                propertiesItem.hidden = !canEditProperties;
                propertiesItem.setAttribute('aria-disabled', String(!canEditProperties));
            }
            if (rotateItem) rotateItem.setAttribute('aria-disabled', String(target.type === 'wire'));
            const width = menu.offsetWidth || 160;
            const height = menu.offsetHeight || 128;
            menu.style.left = Math.max(8, Math.min(window.innerWidth - width - 8, x)) + 'px';
            menu.style.top = Math.max(8, Math.min(window.innerHeight - height - 8, y)) + 'px';
            menu.querySelector('[role="menuitem"]')?.focus();
        }

        function hideElecContextMenu() {
            const menu = document.getElementById('elec-context-menu');
            if (menu) menu.style.display = 'none';
            contextTarget = null;
        }

        function rotateComponent(id) {
            const comp = elecComponents.find(c => c.id === id);
            if (!comp) return;
            comp.properties.rotation = ((comp.properties.rotation || 0) + 90) % 360;
            applyComponentRotation(comp);
            updateElectricWires();
            pushCircuitHistory();
            saveCircuitState();
        }

        function applyComponentRotation(comp) {
            if (!comp?.element) return;
            comp.element.style.rotate = `${comp.properties.rotation || 0}deg`;
            comp.element.classList.toggle('burned', !!comp.properties.burned);
        }

        function openComponentPropertiesSafe(id) {
            const component = elecComponents.find(item => item.id === id);
            if (!component || !componentHasEditableProperties(component.type)) return;
            if (typeof window.openComponentProperties === 'function') window.openComponentProperties(id);
            else if (typeof openComponentProperties === 'function') openComponentProperties(id);
        }

        function componentHasEditableProperties(type) {
            return ['generator', 'lamp', 'resistor', 'ammeter', 'fuse'].includes(type);
        }

        function isTwoTerminalInsertable(type) { return ['lamp', 'resistor', 'switch', 'ammeter', 'fuse'].includes(type); }

        function updateDragInsertPreview(compId) {
            clearDragInsertPreview(true);
            const comp = elecComponents.find(c => c.id === compId);
            if (!comp || !isTwoTerminalInsertable(comp.type)) return;
            if (elecWires.some(wire => wire.fromEndpoint?.comp === compId || wire.toEndpoint?.comp === compId)) return;
            const center = getComponentCenter(comp.element);
            const nearest = findNearestWireSegment(center.x, center.y, compId);
            if (!nearest || nearest.distance > WIRE_INSERT_DISTANCE / elecCamera.zoom) {
                comp.element.classList.add('insert-invalid');
                dragInsertPreview = { componentId: compId, valid: false };
                return;
            }
            const previewRotation = Math.abs(nearest.b.x - nearest.a.x) >= Math.abs(nearest.b.y - nearest.a.y) ? 0 : 90;
            comp.element.style.rotate = `${previewRotation}deg`;
            comp.element.classList.add('insert-preview');
            dragInsertPreview = { componentId: compId, wireId: nearest.wire.id, point: nearest.point, previewRotation, valid: true };
        }

        function clearDragInsertPreview(clearClasses = true) {
            if (clearClasses) document.querySelectorAll('.insert-preview, .insert-invalid').forEach(el => {
                el.classList.remove('insert-preview', 'insert-invalid');
                applyComponentRotation(elecComponents.find(component => component.id === el.id));
            });
            dragInsertPreview = null;
        }

        function getComponentCenter(el) {
            return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
        }

        function findNearestWireSegment(x, y, excludedComponentId = null) {
            const ws = document.getElementById('elec-workspace').getBoundingClientRect();
            let best = null;
            elecWires.forEach(wire => {
                if (excludedComponentId && (wire.fromEndpoint?.comp === excludedComponentId || wire.toEndpoint?.comp === excludedComponentId)) return;
                const start = getEndpointPosition(wire.fromEndpoint, ws);
                const end = getEndpointPosition(wire.toEndpoint, ws);
                const routed = routeManhattan(start, end, wire.points || []);
                for (let i = 1; i < routed.length; i++) {
                    const result = distanceToSegment({ x, y }, routed[i - 1], routed[i]);
                    if (!best || result.distance < best.distance) best = { ...result, wire, a: routed[i - 1], b: routed[i] };
                }
            });
            return best;
        }

        function distanceToSegment(p, a, b) {
            const dx = b.x - a.x, dy = b.y - a.y;
            const len2 = dx * dx + dy * dy;
            const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
            const point = { x: a.x + dx * t, y: a.y + dy * t };
            return { distance: Math.hypot(p.x - point.x, p.y - point.y), point };
        }

        function insertComponentIntoWire(compId, wireId, point) {
            const comp = elecComponents.find(c => c.id === compId);
            const wireIdx = elecWires.findIndex(w => w.id === wireId);
            if (!comp || wireIdx === -1 || !isTwoTerminalInsertable(comp.type)) return;
            if (elecWires.some(wire => wire.fromEndpoint?.comp === compId || wire.toEndpoint?.comp === compId)) return;
            const wire = elecWires[wireIdx];
            if (dragInsertPreview?.componentId === compId) comp.properties.rotation = dragInsertPreview.previewRotation || 0;
            applyComponentRotation(comp);
            const leftEndpoint = wire.fromEndpoint;
            const rightEndpoint = wire.toEndpoint;
            const a = getTerminalEndpoint(compId, 'A');
            const b = getTerminalEndpoint(compId, 'B');
            elecWires.splice(wireIdx, 1);
            elecWires.push(createWireRecord(leftEndpoint, a, []));
            elecWires.push(createWireRecord(b, rightEndpoint, []));
            cleanupElectricalGraph();
            AudioSys.playSuccess();
        }

        function pushCircuitHistory() {
            if (isRestoringCircuit) return;
            const snapshot = serializeCircuitState();
            const last = elecHistory[elecHistoryIndex];
            if (last === snapshot) return;
            elecHistory = elecHistory.slice(0, elecHistoryIndex + 1);
            elecHistory.push(snapshot);
            elecHistoryIndex = elecHistory.length - 1;
            if (elecHistory.length > 60) { elecHistory.shift(); elecHistoryIndex--; }
            updateHistoryButtons();
        }

        function serializeCircuitState() {
            return JSON.stringify({
                version: 2,
                components: elecComponents.map(c => ({ id: c.id, type: c.type, state: c.state, x: c.element.offsetLeft, y: c.element.offsetTop, properties: c.properties })),
                wires: elecWires.map(w => ({ ...w, fromNode: undefined, toNode: undefined })),
                junctions: elecJunctions,
                camera: elecCamera,
                preferences: { gridSnapEnabled, currentFlowEnabled, realisticModeEnabled, soundEnabled: !AudioSys.muted }
            });
        }

        function restoreCircuitState(snapshot) {
            if (!snapshot) return;
            isRestoringCircuit = true;
            clearElectricityWorkspace(false);
            const state = typeof snapshot === 'string' ? JSON.parse(snapshot) : snapshot;
            (state.components || []).forEach(c => createElectricComponent(c.type, c));
            elecJunctions = state.junctions || [];
            elecWires = (state.wires || []).map(w => ({ ...w, fromNode: undefined, toNode: undefined }));
            elecCamera = { ...elecCamera, ...(state.camera || {}) };
            if (state.preferences) {
                gridSnapEnabled = state.preferences.gridSnapEnabled !== false;
                currentFlowEnabled = state.preferences.currentFlowEnabled !== false;
                realisticModeEnabled = !!state.preferences.realisticModeEnabled;
                AudioSys.muted = state.preferences.soundEnabled === false;
            }
            isRestoringCircuit = false;
            setupNodeListeners();
            applyElecCamera();
            refreshElectricPreferences();
            updateElectricWires();
            checkCircuitState();
        }

        function saveCircuitState() {
            if (isRestoringCircuit) return;
            try { localStorage.setItem(ELECTRIC_STORAGE_KEY, serializeCircuitState()); } catch(e) {}
        }

        function loadSavedCircuitState() {
            try {
                const saved = localStorage.getItem(ELECTRIC_STORAGE_KEY) || localStorage.getItem('atlasPhysicsElectricCircuit');
                if (saved) {
                    restoreCircuitState(saved);
                    return true;
                }
            } catch(e) {
                showElecToast('The saved circuit could not be restored.', 'error');
            }
            return false;
        }


 function getComponentResistance(component) {
    if (!component) return Infinity;

    const p = component.properties || {};
    if (p.burned) return Infinity;

    switch (component.type) {
        case 'lamp':
            return p.resistance ?? 60;

        case 'resistor':
            return p.resistance ?? 100;

        case 'ammeter':
            return 0.1;

        case 'voltmeter':
            return 1000000;

        case 'switch':
            return component.state === 'on' ? 0.02 : Infinity;

        case 'fuse':
            return p.burned ? Infinity : (p.resistance ?? 0.05);

        default:
            return Infinity;
    }
}

        function formatOhm(value) {
            if (!isFinite(value)) return '-- Ω';
            return value >= 100 ? `${value.toFixed(0)} Ω` : `${value.toFixed(1)} Ω`;
        }
        function analyzeCircuit(model) {
            const result = { closed: !!model?.closed, loops: 0, branches: 0, type: 'Open' };
            result.branches = elecJunctions.filter(junction => {
                const degree = elecWires.reduce((count, wire) => count + (getEndpointKey(wire.fromEndpoint) === junction.id ? 1 : 0) + (getEndpointKey(wire.toEndpoint) === junction.id ? 1 : 0), 0);
                return degree >= 3;
            }).length;
            if (!model?.closed) return result;
            const measured = model.loads.filter(load => ['lamp', 'resistor'].includes(load.component.type) && Math.abs(load.current) > .0005);
            result.loops = Math.max(1, result.branches + 1);
            if (measured.length <= 1) result.type = 'Simple';
            else {
                const currents = measured.map(load => Math.abs(load.current));
                const voltages = measured.map(load => Math.abs(load.voltage));
                const sameCurrent = currents.every(value => Math.abs(value - currents[0]) < Math.max(.005, currents[0] * .03));
                const sameVoltage = voltages.every(value => Math.abs(value - model.sourceVoltage) < Math.max(.15, model.sourceVoltage * .03));
                result.type = sameVoltage ? 'Parallel' : sameCurrent ? 'Series' : 'Mixed';
            }
            return result;
        }
        function buildElectricalModel() {
            const keys = [];
            const addKey = (key) => { if (key && !keys.includes(key)) keys.push(key); };

            elecComponents.forEach(c => {
                addKey(c.id + '_A');
                addKey(c.id + '_B');
            });
            elecJunctions.forEach(j => addKey(j.id));

            const parent = {};
            keys.forEach(key => parent[key] = key);

            function find(key) {
                if (!parent[key]) parent[key] = key;
                if (parent[key] !== key) parent[key] = find(parent[key]);
                return parent[key];
            }

            function union(a, b) {
                const ra = find(a);
                const rb = find(b);
                if (ra !== rb) parent[rb] = ra;
            }

            elecWires.forEach(wire => {
                const fromEndpoint = wire.fromEndpoint || { kind: 'terminal', comp: wire.fromComp, term: wire.fromTerm };
                const toEndpoint = wire.toEndpoint || { kind: 'terminal', comp: wire.toComp, term: wire.toTerm };
                const connectedKeys = [
                    getEndpointKey(fromEndpoint),
                    ...(wire.junctionIds || []),
                    getEndpointKey(toEndpoint)
                ].filter(Boolean);

                for (let i = 1; i < connectedKeys.length; i++) {
                    union(connectedKeys[0], connectedKeys[i]);
                }
            });

           
            const groupOf = (key) => find(key);
            const gen = elecComponents.find(c => c.type === 'generator');
            const sourceVoltage = gen?.properties?.voltage ?? 12;           
            const loads = [];

            elecComponents.forEach(c => {
                if (c.type === 'generator') return;
                const resistance = getComponentResistance(c);
                if (!isFinite(resistance)) return;
                const a = groupOf(c.id + '_A');
                const b = groupOf(c.id + '_B');
                if (a === b) return;
                loads.push({ component: c, a, b, resistance, voltage: 0, current: 0, power: 0 });
            });

            if (!gen) return { gen: null, generators: [], sourceVoltage, loads, totalCurrent: 0, totalPower: 0, equivalentResistance: Infinity, closed: false, shortCircuit: false, topology: 'Open', branches: 0, efficiency: 100, voltages: {} };

            const genA = groupOf(gen.id + '_A');
            const genB = groupOf(gen.id + '_B');
            const shortCircuit = genA === genB;
            const groups = [...new Set(keys.map(groupOf))];
            const fixed = { [genA]: 0, [genB]: sourceVoltage };
            const unknowns = groups.filter(g => fixed[g] === undefined);
            const index = Object.fromEntries(unknowns.map((g, i) => [g, i]));
            const n = unknowns.length;
            const matrix = Array.from({ length: n }, () => Array(n).fill(0));
            const rhs = Array(n).fill(0);

            function stamp(a, b, r) {
                if (!isFinite(r) || r <= 0) return;
                const conductance = 1 / r;
                const aUnknown = index[a] !== undefined;
                const bUnknown = index[b] !== undefined;

                if (aUnknown) matrix[index[a]][index[a]] += conductance;
                if (bUnknown) matrix[index[b]][index[b]] += conductance;
                if (aUnknown && bUnknown) {
                    matrix[index[a]][index[b]] -= conductance;
                    matrix[index[b]][index[a]] -= conductance;
                }
                if (aUnknown && fixed[b] !== undefined) rhs[index[a]] += conductance * fixed[b];
                if (bUnknown && fixed[a] !== undefined) rhs[index[b]] += conductance * fixed[a];
            }

            loads.forEach(load => stamp(load.a, load.b, load.resistance));

            const voltages = { ...fixed };
            if (n > 0) {
                const solution = solveLinearSystem(matrix, rhs);
                unknowns.forEach((g, i) => voltages[g] = solution[i] || 0);
            }

            let totalCurrent = 0;
            loads.forEach(load => {
                const va = voltages[load.a] || 0;
                const vb = voltages[load.b] || 0;
                load.voltage = va - vb;
                load.current = load.voltage / load.resistance;
                load.power = Math.abs(load.voltage * load.current);
                if (load.a === genB) totalCurrent += load.current;
                if (load.b === genB) totalCurrent -= load.current;
            });

            totalCurrent = Math.abs(totalCurrent);
            const equivalentResistance = totalCurrent > 0.000001 ? sourceVoltage / totalCurrent : Infinity;
            const closed = totalCurrent > 0.0005 && !shortCircuit;
            const totalPower = loads.reduce((sum, load) => sum + load.power, 0);
            const draft = { gen, generators: elecComponents.filter(c => c.type === 'generator'), genA, genB, sourceVoltage, loads, totalCurrent, totalPower, equivalentResistance, closed, shortCircuit, voltages };
            const topology = analyzeCircuit(draft);
            const usefulPower = loads.filter(load => !['switch', 'ammeter', 'voltmeter', 'fuse'].includes(load.component.type)).reduce((sum, load) => sum + load.power, 0);
            return { ...draft, topology: topology.type, branches: topology.branches, loops: topology.loops, efficiency: totalPower > 1e-9 ? Math.max(0, Math.min(100, usefulPower / totalPower * 100)) : 100 };
        }

        function solveLinearSystem(matrix, rhs) {
            const n = rhs.length;
            const a = matrix.map((row, i) => [...row, rhs[i]]);

            for (let col = 0; col < n; col++) {
                let pivot = col;
                for (let row = col + 1; row < n; row++) {
                    if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
                }
                if (Math.abs(a[pivot][col]) < 1e-10) continue;
                [a[col], a[pivot]] = [a[pivot], a[col]];

                const div = a[col][col];
                for (let j = col; j <= n; j++) a[col][j] /= div;
                for (let row = 0; row < n; row++) {
                    if (row === col) continue;
                    const factor = a[row][col];
                    for (let j = col; j <= n; j++) a[row][j] -= factor * a[col][j];
                }
            }

            return a.map(row => row[n]);
        }

        function detectCircuitLesson(model) {
            const lampCount = model.loads.filter(load => load.component.type === 'lamp').length;
            const resistorCount = model.loads.filter(load => load.component.type === 'resistor').length;
            const measuredLoads = model.loads.filter(load => load.component.type === 'lamp' || load.component.type === 'resistor');
            if (model.shortCircuit) {
                return "Court-circuit : les deux bornes du générateur sont reliées directement. Le courant devient dangereux.";
            }
            if (!model.gen) return "Ajoutez un générateur pour commencer l'analyse électrique.";
            if (!model.closed) return "Circuit ouvert : I = 0 A. Fermez la boucle avec les deux bornes du générateur.";
            if (measuredLoads.length === 0) return "Circuit fermé sans récepteur ohmique : ajoutez une lampe ou une résistance.";

            const absCurrents = measuredLoads.map(load => Math.abs(load.current));
            const absVoltages = measuredLoads.map(load => Math.abs(load.voltage));
            const sameCurrent = absCurrents.every(i => Math.abs(i - absCurrents[0]) < 0.01);
            const sameVoltage = absVoltages.every(u => Math.abs(u - model.sourceVoltage) < 0.25);
            const totalBranchCurrent = absCurrents.reduce((sum, value) => sum + value, 0);

           if (lampCount >= 2 && sameVoltage) {
          return `Montage en dérivation : chaque lampe reçoit ${model.sourceVoltage.toFixed(1)} V et le courant total vaut ${totalBranchCurrent.toFixed(2)} A.`;
    }

    if (lampCount >= 2 && sameCurrent) {
       const sumVoltage = absVoltages.reduce((sum, value) => sum + value, 0);
       return `Montage en série : le courant est identique dans chaque lampe (${absCurrents[0].toFixed(2)} A) et les tensions s'additionnent (${sumVoltage.toFixed(1)} V).`;
    }

     if (lampCount === 1 && resistorCount >= 1) {
      return "Loi d'Ohm : la résistance limite le courant. U = R × I.";
    }

     return "Loi d'Ohm appliquée : pour chaque conducteur ohmique, U = R × I.";
    }

        function updateElectricalLessonPanel(model) {
            const uEl = document.getElementById('elec-val-u');
            const iEl = document.getElementById('elec-val-i');
            const rEl = document.getElementById('elec-val-r');
            const noteEl = document.getElementById('elec-law-note');
            const branchEl = document.getElementById('elec-branch-list');
            if (!uEl || !iEl || !rEl || !noteEl || !branchEl) return;

            uEl.innerText = `${model.sourceVoltage.toFixed(1)} V`;
            iEl.innerText = `${model.totalCurrent.toFixed(2)} A`;
            rEl.innerText = formatOhm(model.equivalentResistance);
            noteEl.innerText = detectCircuitLesson(model);
            const elapsedSeconds = Math.max(0, (performance.now() - electricEnergyStartedAt) / 1000);
            document.getElementById('elec-val-p').innerText = `${(model.totalPower || 0).toFixed(2)} W`;
            document.getElementById('elec-val-e').innerText = `${((model.totalPower || 0) * elapsedSeconds).toFixed(2)} J`;
            document.getElementById('elec-val-eff').innerText = `${Math.round(model.efficiency ?? 100)}%`;
            document.getElementById('elec-val-branches').innerText = String(model.branches || 0);
            document.getElementById('elec-val-topology').innerText = model.shortCircuit ? 'Short' : (model.topology || 'Open');

            const labels = { lamp: 'Lampe', resistor: 'Résistance', switch: 'Interrupteur', ammeter: 'Ampèremètre', voltmeter: 'Voltmètre' };
            const rows = model.loads.map(load => {
                const name = labels[load.component.type] || load.component.type;
                const absU = Math.abs(load.voltage);
                const absI = Math.abs(load.current);
                let law = `ΔV=${absU.toFixed(1)}V | I=${absI.toFixed(3)}A | P=${load.power.toFixed(2)}W`;
                if (load.component.type === 'switch') law = 'K fermé';
                if (load.component.type === 'ammeter') law = `I=${absI.toFixed(2)}A`;
                if (load.component.type === 'voltmeter') law = `U=${absU.toFixed(1)}V`;
                return `<div class="elec-branch-row"><span>${name}</span><span>${law}</span></div>`;
            });
            branchEl.innerHTML = rows.length ? rows.join('') : '<span style="color: var(--text-muted);">Aucun récepteur mesuré.</span>';
            updateCircuitValidation(model);
        }

        function updateCircuitValidation(model) {
            const issues = [];
            const terminalDegree = new Map();
            elecWires.forEach(wire => [getEndpointKey(wire.fromEndpoint), getEndpointKey(wire.toEndpoint)].forEach(key => terminalDegree.set(key, (terminalDegree.get(key) || 0) + 1)));
            if (!model.gen) issues.push({ level: 'warn', text: 'No generator: add a source to establish a potential difference.' });
            if ((model.generators || []).length > 1) issues.push({ level: 'error', text: 'Multiple generators are not supported in one connected model.' });
            if (model.shortCircuit) issues.push({ level: 'error', text: 'Short circuit: disconnect the direct source path or add sufficient resistance.' });
            else if (model.gen && !model.closed) issues.push({ level: 'warn', text: 'Open circuit: complete a loop from one source terminal to the other through a load.' });
            elecComponents.forEach(component => {
                if (component.properties?.burned) issues.push({ level: 'error', text: `${componentTitlesForValidation(component.type)} has failed after exceeding its rating. Open Properties to review or repair it.` });
                const missing = ['A', 'B'].filter(term => !(terminalDegree.get(`${component.id}_${term}`) || 0));
                if (missing.length) issues.push({ level: 'warn', text: `${componentTitlesForValidation(component.type)} is disconnected at ${missing.join(' and ')}.` });
            });
            if (!issues.length) issues.push({ level: 'ok', text: `${model.topology} circuit valid: Ohm’s law and Kirchhoff’s laws are satisfied.` });
            const list = document.getElementById('elec-validation-list');
            const level = issues.some(issue => issue.level === 'error') ? 'error' : issues.some(issue => issue.level === 'warn') ? 'warn' : 'info';
            list.dataset.level = level;
            list.innerHTML = issues.slice(0, 6).map(issue => `<li>${escapeElecText(issue.text)}</li>`).join('');
        }

        function componentTitlesForValidation(type) {
            return ({ generator: 'Generator', lamp: 'Lamp', resistor: 'Resistor', switch: 'Switch', ammeter: 'Ammeter', voltmeter: 'Voltmeter', fuse: 'Fuse' })[type] || type;
        }

        function escapeElecText(value) {
            const span = document.createElement('span');
            span.textContent = String(value);
            return span.innerHTML;
        }
        
        function updateWirePhysics(model) {
            const loadByComponent = new Map(model.loads.map(load => [load.component.id, load]));
            elecWires.forEach(wire => {
                wire.currentMagnitude = model.closed ? model.totalCurrent : 0;
                wire.currentDirection = 1;
                const candidates = [
                    { endpoint: wire.fromEndpoint, atFrom: true },
                    { endpoint: wire.toEndpoint, atFrom: false }
                ];
                for (const candidate of candidates) {
                    const endpoint = candidate.endpoint;
                    if (endpoint?.kind !== 'terminal') continue;
                    if (endpoint.comp === model.gen?.id) {
                        const awayFromPositive = endpoint.term === 'B';
                        wire.currentDirection = candidate.atFrom === awayFromPositive ? 1 : -1;
                        wire.currentMagnitude = model.totalCurrent;
                        break;
                    }
                    const load = loadByComponent.get(endpoint.comp);
                    if (!load || Math.abs(load.current) < .000001) continue;
                    const sign = Math.sign(load.current) || 1;
                    const awayFromTerminal = endpoint.term === 'B' ? sign : -sign;
                    wire.currentDirection = candidate.atFrom ? awayFromTerminal : -awayFromTerminal;
                    wire.currentMagnitude = Math.abs(load.current);
                    break;
                }
            });
        }

        function checkCircuitState() {
          let model = buildElectricalModel();
          if (realisticModeEnabled && applyElectricalFailures(model)) {
              model = buildElectricalModel();
              pushCircuitHistory();
              saveCircuitState();
          }

          latestElectricalModel = model;
          updateElectricalLessonPanel(model);
          updateWirePhysics(model);
          updateElectricWires(model);
          elecComponents.forEach(c => {
                if (c.type !== 'lamp') return;
                const load = model.loads.find(item => item.component.id === c.id);
                const lit = !!load && Math.abs(load.current) > 0.005 && !model.shortCircuit;
                setLampOn(c, lit, load ? Math.abs(load.power) : 0);
            });
          evaluateElectricLearning(model);
          checkElectricAchievements(model);
        }

        function applyElectricalFailures(model) {
            if (!model.closed || model.shortCircuit) return false;
            let changed = false;
            model.loads.forEach(load => {
                const properties = load.component.properties || {};
                if (properties.burned) return;
                const overCurrent = Number.isFinite(properties.maxCurrent) && Math.abs(load.current) > properties.maxCurrent;
                const overPower = Number.isFinite(properties.maxPower) && load.power > properties.maxPower;
                const overVoltage = Number.isFinite(properties.maxVoltage) && Math.abs(load.voltage) > properties.maxVoltage;
                if (overCurrent || overPower || overVoltage) {
                    properties.burned = true;
                    load.component.element.classList.add('burned');
                    changed = true;
                    const reason = overCurrent ? `${Math.abs(load.current).toFixed(2)} A exceeds ${properties.maxCurrent} A` : overPower ? `${load.power.toFixed(2)} W exceeds ${properties.maxPower} W` : `${Math.abs(load.voltage).toFixed(1)} V exceeds ${properties.maxVoltage} V`;
                    showElecToast(`${componentTitlesForValidation(load.component.type)} failed: ${reason}.`, 'error', 6000);
                }
            });
            return changed;
        }
         

    

 

        function setLampOn(lampComp, turnOn, power = 0) {
            if (turnOn) {
                const glow = Math.min(0.85, 0.25 + power / 8);
                lampComp.element.classList.add('active');
                const bg = lampComp.element.querySelector('.lamp-filament-bg');
                if (bg) {
                    bg.setAttribute('fill', `rgba(234,179,8,${glow.toFixed(2)})`);
                    bg.style.filter = `drop-shadow(0px 0px ${Math.round(10 + glow * 14)}px #eab308)`;
                }
            } else {
                lampComp.element.classList.remove('active');
                const bg = lampComp.element.querySelector('.lamp-filament-bg');
                if (bg) {
                    bg.setAttribute('fill', 'rgba(253,224,71,0.02)');
                    bg.style.filter = "none";
                }
            }
        }

        function setAllLamps(turnOn) {
            elecComponents.forEach(c => {
                if (c.type === 'lamp') setLampOn(c, turnOn);
            });
        }

        function clearElectricityWorkspace(commit = true) {
            if (commit && elecComponents.length && !confirm('Clear every component and wire? You can undo this action.')) return;
            if (commit) AudioSys.playDelete();
            document.querySelectorAll('#elec-scene > .elec-placed-component').forEach(element => element.remove());
            elecComponents = [];
            elecWires = [];
            elecJunctions = [];
            selectedComponentIds.clear();
            selectedComponentId = null;
            selectedWireId = null;
            clearSelectedEndpoint();
            checkCircuitState();
            if (commit && !isRestoringCircuit) {
                pushCircuitHistory();
                saveCircuitState();
            }
        }

        function undoCircuit() {
            if (elecHistoryIndex <= 0) return;
            elecHistoryIndex--;
            restoreCircuitState(elecHistory[elecHistoryIndex]);
            updateHistoryButtons();
            saveCircuitState();
            AudioSys.playTick(560, .05);
        }

        function redoCircuit() {
            if (elecHistoryIndex >= elecHistory.length - 1) return;
            elecHistoryIndex++;
            restoreCircuitState(elecHistory[elecHistoryIndex]);
            updateHistoryButtons();
            saveCircuitState();
            AudioSys.playTick(780, .05);
        }

        function updateHistoryButtons() {
            const undo = document.getElementById('elec-undo-btn');
            const redo = document.getElementById('elec-redo-btn');
            if (undo) undo.disabled = elecHistoryIndex <= 0;
            if (redo) redo.disabled = elecHistoryIndex >= elecHistory.length - 1;
        }

        function applyElecCamera() {
            elecCamera.zoom = Math.max(.35, Math.min(2.5, elecCamera.zoom));
            const scene = document.getElementById('elec-scene');
            if (scene) scene.style.transform = `translate(${elecCamera.x}px, ${elecCamera.y}px) scale(${elecCamera.zoom})`;
            const readout = document.getElementById('elec-camera-readout');
            if (readout) readout.textContent = `${Math.round(elecCamera.zoom * 100)}%`;
        }

        function toggleElecSettings(event) {
            event?.stopPropagation();
            const menu = document.getElementById('elec-toolbar');
            const button = document.getElementById('elec-settings-btn');
            if (!menu || !button) return;
            const isOpen = !menu.classList.contains('open');
            menu.classList.toggle('open', isOpen);
            menu.setAttribute('aria-hidden', String(!isOpen));
            button.setAttribute('aria-expanded', String(isOpen));
            if (isOpen) menu.querySelector('button:not([disabled])')?.focus();
        }

        function closeElecSettings() {
            const menu = document.getElementById('elec-toolbar');
            const button = document.getElementById('elec-settings-btn');
            menu?.classList.remove('open');
            menu?.setAttribute('aria-hidden', 'true');
            button?.setAttribute('aria-expanded', 'false');
        }

        function resetElecCamera() {
            const workspace = document.getElementById('elec-workspace');
            if (!workspace || !elecComponents.length) elecCamera = { x: 0, y: 0, zoom: 1 };
            else {
                const minX = Math.min(...elecComponents.map(c => c.element.offsetLeft));
                const minY = Math.min(...elecComponents.map(c => c.element.offsetTop));
                const maxX = Math.max(...elecComponents.map(c => c.element.offsetLeft + c.element.offsetWidth));
                const maxY = Math.max(...elecComponents.map(c => c.element.offsetTop + c.element.offsetHeight));
                const rect = workspace.getBoundingClientRect();
                const zoom = Math.max(.35, Math.min(1.4, Math.min((rect.width - 120) / Math.max(180, maxX - minX), (rect.height - 190) / Math.max(120, maxY - minY))));
                elecCamera = { zoom, x: (rect.width - (minX + maxX) * zoom) / 2, y: (rect.height - (minY + maxY) * zoom) / 2 };
            }
            applyElecCamera();
            saveCircuitState();
        }

        function toggleElecGridSnap() {
            gridSnapEnabled = !gridSnapEnabled;
            refreshElectricPreferences();
            saveCircuitState();
            showElecToast(`Grid snapping ${gridSnapEnabled ? 'enabled' : 'disabled'}.`, 'success');
        }

        function toggleElecCurrentFlow() {
            currentFlowEnabled = !currentFlowEnabled;
            refreshElectricPreferences();
            updateElectricWires(latestElectricalModel);
            saveCircuitState();
        }

        function toggleElecRealisticMode() {
            realisticModeEnabled = !realisticModeEnabled;
            refreshElectricPreferences();
            checkCircuitState();
            saveCircuitState();
            showElecToast(realisticModeEnabled ? 'Realistic mode enabled: components can fail when ratings are exceeded.' : 'Educational mode enabled: component failures are disabled.', realisticModeEnabled ? 'error' : 'success', 4800);
        }

        function toggleElecSound() {
            AudioSys.muted = !AudioSys.muted;
            refreshElectricPreferences();
            if (!AudioSys.muted) AudioSys.playTick(900, .06);
            saveCircuitState();
        }

        function refreshElectricPreferences() {
            [['elec-grid-btn', gridSnapEnabled], ['elec-flow-btn', currentFlowEnabled], ['elec-realistic-btn', realisticModeEnabled], ['elec-sound-btn', !AudioSys.muted]].forEach(([id, pressed]) => document.getElementById(id)?.setAttribute('aria-pressed', String(pressed)));
            const grid = document.getElementById('elec-grid-layer');
            if (grid) grid.style.display = gridSnapEnabled ? 'block' : 'none';
            const sound = document.getElementById('elec-sound-btn');
            if (sound) sound.firstChild.textContent = AudioSys.muted ? '🔇 ' : '🔊 ';
        }

        function showElecToast(message, type = 'info', duration = 3200) {
            const region = document.getElementById('elec-toast-region');
            if (!region) return;
            const toast = document.createElement('div');
            toast.className = `elec-toast ${type}`;
            toast.textContent = message;
            region.appendChild(toast);
            setTimeout(() => toast.remove(), duration);
        }

        function rotateSelectedComponents() {
            const ids = selectedComponentIds.size ? [...selectedComponentIds] : selectedComponentId ? [selectedComponentId] : [];
            if (!ids.length) return;
            ids.forEach(id => {
                const component = elecComponents.find(c => c.id === id);
                if (!component) return;
                component.properties.rotation = ((component.properties.rotation || 0) + 90) % 360;
                applyComponentRotation(component);
            });
            updateElectricWires(latestElectricalModel);
            checkCircuitState();
            pushCircuitHistory();
            saveCircuitState();
        }

        const electricMissions = {
            closed: { title: 'Build a closed circuit', text: 'Create any valid powered loop with one source and one load.', test: model => model.closed },
            lamp: { title: 'Light one lamp', text: 'Power a lamp without a short circuit.', test: model => model.loads.some(load => load.component.type === 'lamp' && load.power > .01) && !model.shortCircuit },
            series: { title: 'Series circuit', text: 'Power at least two lamps or resistors in series.', test: model => model.topology === 'Series' && model.loads.filter(load => ['lamp', 'resistor'].includes(load.component.type)).length >= 2 },
            parallel: { title: 'Parallel circuit', text: 'Build two powered receiver branches in parallel.', test: model => model.topology === 'Parallel' },
            measure: { title: 'Measure current', text: 'Place an ammeter in a powered branch and obtain a non-zero reading.', test: model => model.loads.some(load => load.component.type === 'ammeter' && Math.abs(load.current) > .001) }
        };

        function openElectricMissions() {
            closeElecSettings();
            electricLearning.mode = 'chooser';
            const panel = document.getElementById('elec-learning-panel');
            panel.classList.add('active');
            document.getElementById('elec-learning-title').textContent = 'Electricity missions';
            document.getElementById('elec-learning-text').innerHTML = Object.entries(electricMissions).map(([id, mission]) => `<button type="button" class="ui-btn" style="width:100%;margin:6px 0;justify-content:flex-start" onclick="startElectricMission('${id}')">🎯 ${escapeElecText(mission.title)}</button>`).join('');
            document.querySelector('#elec-learning-progress > span').style.width = '0%';
        }

        function startElectricMission(id) {
            if (!electricMissions[id]) return;
            electricLearning.mode = 'mission';
            electricLearning.mission = id;
            document.getElementById('elec-learning-panel').classList.add('active');
            evaluateElectricLearning(latestElectricalModel || buildElectricalModel());
            saveElectricLearning();
        }

        function restartElectricLearning() {
            if (electricLearning.mode === 'mission' && electricLearning.mission) startElectricMission(electricLearning.mission);
            else openElectricMissions();
        }

        function closeElectricLearning() {
            document.getElementById('elec-learning-panel')?.classList.remove('active');
        }

        function evaluateElectricLearning(model) {
            if (electricLearning.mode === 'mission' && electricLearning.mission) {
                const mission = electricMissions[electricLearning.mission];
                document.getElementById('elec-learning-title').textContent = `Mission · ${mission.title}`;
                document.getElementById('elec-learning-text').textContent = mission.text;
                const complete = mission.test(model);
                document.querySelector('#elec-learning-progress > span').style.width = complete ? '100%' : '12%';
                if (complete) {
                    showElecToast(`Mission complete: ${mission.title}`, 'success', 5000);
                    AudioSys.playSuccess();
                    electricLearning.mode = null;
                    saveElectricLearning();
                }
            }
        }

        function checkElectricAchievements(model) {
            const definitions = {
                apprentice: ['⚡', 'Electricity Apprentice', () => elecComponents.length >= 1],
                firstCircuit: ['🏆', 'First Circuit', () => model.closed],
                firstLamp: ['💡', 'First Lamp', () => model.loads.some(load => load.component.type === 'lamp' && load.power > .01)],
                series: ['🔗', 'Series Master', () => model.topology === 'Series' && model.loads.length >= 2],
                parallel: ['⑂', 'Parallel Master', () => model.topology === 'Parallel'],
                engineer: ['🛠', 'Circuit Engineer', () => elecComponents.length >= 10]
            };
            const unlocked = new Set(electricLearning.achievements || []);
            Object.entries(definitions).forEach(([id, [icon, title, test]]) => {
                if (!unlocked.has(id) && test()) {
                    unlocked.add(id);
                    showElecToast(`${icon} Achievement unlocked: ${title}`, 'success', 5200);
                }
            });
            electricLearning.achievements = [...unlocked];
            saveElectricLearning();
        }

        function loadElectricLearning() {
            try { electricLearning = { ...electricLearning, ...JSON.parse(localStorage.getItem('atlasPhysicsElectricLearningV1') || '{}') }; } catch(e) {}
            if (electricLearning.mode === 'tutorial') {
                electricLearning.mode = null;
                electricLearning.mission = null;
            }
            delete electricLearning.step;
        }

        function saveElectricLearning() {
            try { localStorage.setItem('atlasPhysicsElectricLearningV1', JSON.stringify(electricLearning)); } catch(e) {}
        }

        // Initialize variables & bindings
        window.addEventListener('load', () => {
            if (domElements.showRulerCheckbox) {
                domElements.showRulerCheckbox.addEventListener('change', handleRulerCheckboxChange);
            }
            initSliders();

            // Enregistrer la position de la souris en temps réel sur la table
            document.getElementById('electricity-lab-view').addEventListener('mousemove', (e) => {
                const point = clientToWorkspace(e.clientX, e.clientY);
                currentMousePos.x = point.x;
                currentMousePos.y = point.y;
                
                // N'actualise graphiquement la spline que si l'on est en train d'étirer activement le câble
                if (selectedNode && isWireDrawing) {
                    updateElectricWires();
                }
            });

            // A click in empty space finishes the current segment at a real junction.
            // Wiring stays paused until the student clicks that junction again.
            document.getElementById('elec-workspace').addEventListener('click', (e) => {
                if (selectedNode && isWireDrawing) {
                    if (!e.target.classList.contains('elec-node') && !e.target.closest('.elec-placed-component,.elec-junction-dot,.elec-wire-path')) {
                        const point = clientToWorkspace(e.clientX, e.clientY);
                        const junction = createWireJunction(point.x, point.y);
                        AudioSys.playTick(750, 0.03);
                        finishWireToEndpoint(makeJunctionEndpoint(junction));
                        if (!junctionPauseHintShown) {
                            junctionPauseHintShown = true;
                            showElecToast('Junction created. Click it when you want to continue the wire.', 'success', 3200);
                        }
                    }
                } else if (!e.shiftKey && !e.target.closest('.elec-wire-path,.elec-placed-component,.elec-junction-dot')) clearSelection();
            });

            // Annuler le fil en cours de création via un clic droit
            document.getElementById('electricity-lab-view').addEventListener('contextmenu', (e) => {
                if (selectedNode) {
                    e.preventDefault();
                    e.stopPropagation();
                    clearSelectedEndpoint();
                    updateElectricWires();
                    AudioSys.playDelete();
                }
            });

            // Annuler via la touche Échap
            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && selectedNode) {
                    clearSelectedEndpoint();
                    updateElectricWires();
                    AudioSys.playDelete();
                }
            });

            // --- INTERACTIVE RIGHT-CLICK DETECTOR TO SHOW SCHOLASTIC CONTEXT DELETE MENU ---
            window.addEventListener('contextmenu', (e) => {
                if (document.getElementById('physics-lab-view').style.display !== 'block') return;
                // Prevent browser standard menu
                e.preventDefault();

                const canvasRect = render.canvas.getBoundingClientRect();
                const mouseX = e.clientX - canvasRect.left;
                const mouseY = e.clientY - canvasRect.top;

                const bodies = Composite.allBodies(world);
                const clickedBodies = Query.point(bodies, { x: mouseX, y: mouseY });

                // Find top dynamic body under pointer
                const targetBody = clickedBodies.find(b => !b.isStatic && b.label !== 'ground' && b.label !== 'left-wall' && b.label !== 'right-wall');

                if (targetBody) {
                    AudioSys.playTick(600, 0.05);
                    deleteTargetObject = targetBody;

                    const menu = domElements.contextMenu;
                    if (menu) {
                        menu.style.display = 'block';
                        menu.style.left = `${e.clientX}px`;
                        menu.style.top = `${e.clientY}px`;
                    }
                } else {
                    const menu = domElements.contextMenu;
                    if (menu) menu.style.display = 'none';
                }
            });

            // Dismiss context menu on click elsewhere
window.addEventListener("click", (e) => {
    const menu = domElements.contextMenu;
    if (menu && !menu.contains(e.target)) {
        menu.style.display = "none";
    }
    const elecMenu = document.getElementById('elec-context-menu');
    if (elecMenu && !elecMenu.contains(e.target)) hideElecContextMenu();
    const settingsWrap = document.getElementById('elec-settings-wrap');
    if (settingsWrap && !settingsWrap.contains(e.target)) closeElecSettings();

    const panel = document.getElementById("component-properties");

    if (
        panel &&
        panel.style.display === "block" &&
        !panel.contains(e.target)
    ) {
        closeProperties();
    }

});

        // Initialize canvas sizing on load
        resizeCanvas();
        Runner.stop(runner);
        renderKinematicGraph();

        loadElectricLearning();
        const restoredCircuit = loadSavedCircuitState();
        if (!restoredCircuit) checkCircuitState();
        elecHistory = [serializeCircuitState()];
        elecHistoryIndex = 0;
        updateHistoryButtons();
        applyElecCamera();
        refreshElectricPreferences();
        document.querySelectorAll('.elec-component-item').forEach(item => {
            item.setAttribute('role', 'button');
            item.tabIndex = 0;
            item.setAttribute('aria-label', `Place ${item.textContent.trim()}`);
            item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); } });
        });

        const elecWorkspace = document.getElementById('elec-workspace');
        elecWorkspace.addEventListener('wheel', e => {
            e.preventDefault();
            const rect = elecWorkspace.getBoundingClientRect();
            const pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            const logical = { x: (pointer.x - elecCamera.x) / elecCamera.zoom, y: (pointer.y - elecCamera.y) / elecCamera.zoom };
            const nextZoom = Math.max(.35, Math.min(2.5, elecCamera.zoom * Math.exp(-e.deltaY * .0015)));
            elecCamera.x = pointer.x - logical.x * nextZoom;
            elecCamera.y = pointer.y - logical.y * nextZoom;
            elecCamera.zoom = nextZoom;
            applyElecCamera();
            saveCircuitState();
        }, { passive: false });

        elecWorkspace.addEventListener('pointerdown', e => {
            if (e.target.closest('.elec-placed-component,.elec-wire-path,.elec-junction-dot') || selectedNode) return;
            const isPan = e.button === 1 || e.altKey || elecSpacePressed;
            const workspaceRect = elecWorkspace.getBoundingClientRect();
            if (isPan) {
                e.preventDefault();
                elecWorkspace.classList.add('is-panning');
                const start = { x: e.clientX, y: e.clientY, cameraX: elecCamera.x, cameraY: elecCamera.y };
                const move = event => {
                    elecCamera.x = start.cameraX + event.clientX - start.x;
                    elecCamera.y = start.cameraY + event.clientY - start.y;
                    applyElecCamera();
                };
                const up = () => {
                    elecWorkspace.classList.remove('is-panning');
                    window.removeEventListener('pointermove', move);
                    saveCircuitState();
                };
                window.addEventListener('pointermove', move);
                window.addEventListener('pointerup', up, { once: true });
                return;
            }
            if (e.button !== 0) return;
            const start = { x: e.clientX - workspaceRect.left, y: e.clientY - workspaceRect.top };
            const marquee = document.getElementById('elec-selection-rect');
            marquee.hidden = false;
            const move = event => {
                const x = event.clientX - workspaceRect.left, y = event.clientY - workspaceRect.top;
                marquee.style.left = `${Math.min(start.x, x)}px`;
                marquee.style.top = `${Math.min(start.y, y)}px`;
                marquee.style.width = `${Math.abs(x - start.x)}px`;
                marquee.style.height = `${Math.abs(y - start.y)}px`;
            };
            const up = event => {
                window.removeEventListener('pointermove', move);
                marquee.hidden = true;
                const end = { x: event.clientX - workspaceRect.left, y: event.clientY - workspaceRect.top };
                if (Math.hypot(end.x - start.x, end.y - start.y) < 6) return;
                const a = clientToWorkspace(workspaceRect.left + Math.min(start.x, end.x), workspaceRect.top + Math.min(start.y, end.y));
                const b = clientToWorkspace(workspaceRect.left + Math.max(start.x, end.x), workspaceRect.top + Math.max(start.y, end.y));
                selectedComponentIds = new Set(elecComponents.filter(component => {
                    const center = getComponentCenter(component.element);
                    return center.x >= a.x && center.x <= b.x && center.y >= a.y && center.y <= b.y;
                }).map(component => component.id));
                selectedComponentId = selectedComponentIds.size === 1 ? [...selectedComponentIds][0] : null;
                selectedWireId = null;
                document.querySelectorAll('.elec-placed-component').forEach(element => {
                    const selected = selectedComponentIds.has(element.id);
                    element.classList.toggle('selected', selected && selectedComponentIds.size === 1);
                    element.classList.toggle('multi-selected', selected && selectedComponentIds.size > 1);
                });
                updateElectricWires(latestElectricalModel);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up, { once: true });
        });

        document.querySelectorAll('#elec-context-menu [data-action]').forEach(item => {
            const activate = () => {
                if (!contextTarget) return;
                if (item.dataset.action === 'delete') deleteSelectedElectricalItem();
                if (item.dataset.action === 'rotate' && contextTarget.type === 'component') rotateSelectedComponents();
                if (item.dataset.action === 'properties' && contextTarget.type === 'component') openComponentProperties(contextTarget.id);
                hideElecContextMenu();
            };
            item.addEventListener('click', activate);
            item.addEventListener('keydown', e => {
                const items = [...document.querySelectorAll('#elec-context-menu [role="menuitem"]')].filter(node => node.getAttribute('aria-disabled') !== 'true');
                const index = items.indexOf(item);
                if (e.key === 'Enter' || e.key === ' ') activate();
                if (e.key === 'ArrowDown') { e.preventDefault(); items[(index + 1) % items.length]?.focus(); }
                if (e.key === 'ArrowUp') { e.preventDefault(); items[(index - 1 + items.length) % items.length]?.focus(); }
                if (e.key === 'Escape') hideElecContextMenu();
            });
        });

        window.addEventListener('keydown', e => {
            if (e.key === ' ') elecSpacePressed = true;
            if (document.getElementById('electricity-lab-view').style.display !== 'block' || e.target.matches('input,select,textarea')) return;
            if (e.key === ' ') e.preventDefault();
            const command = e.metaKey || e.ctrlKey;
            if (command && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redoCircuit() : undoCircuit(); }
            if (command && e.key.toLowerCase() === 'y') { e.preventDefault(); redoCircuit(); }
            if (command && e.key.toLowerCase() === 'a') { e.preventDefault(); selectedComponentIds = new Set(elecComponents.map(c => c.id)); selectedComponentId = null; document.querySelectorAll('.elec-placed-component').forEach(el => { el.classList.remove('selected'); el.classList.add('multi-selected'); }); }
            if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelectedElectricalItem(); }
            if (e.key.toLowerCase() === 'r' && selectedComponentIds.size) { e.preventDefault(); rotateSelectedComponents(); }
            if (e.key === 'Escape') { closeProperties(); closeElecSettings(); clearSelection(); }
        });
        window.addEventListener('keyup', e => { if (e.key === ' ') elecSpacePressed = false; });
        document.getElementById('component-properties-backdrop').addEventListener('pointerdown', e => { if (e.target.id === 'component-properties-backdrop') closeProperties(); });
        window.addEventListener('beforeunload', saveCircuitState);

window.currentComponent = null;

window.openComponentProperties = function(id) {
    currentComponent = elecComponents.find(c => c.id === id);
    if (!currentComponent || !componentHasEditableProperties(currentComponent.type)) {
        currentComponent = null;
        return;
    }
    const icon = document.getElementById("prop-icon");
    const subtitle = document.getElementById("prop-subtitle");
    const label = document.getElementById("prop-label");
    const unit = document.getElementById("prop-unit");

    const panel = document.getElementById("component-properties");
    const backdrop = document.getElementById("component-properties-backdrop");
    const title = document.getElementById("prop-title");
    const voltageInput = document.getElementById("prop-voltage");
    const currentInput = document.getElementById("prop-current");
    const powerInput = document.getElementById("prop-power");
    backdrop.classList.add('active');
    backdrop.setAttribute('aria-hidden', 'false');
    document.getElementById('prop-repair').hidden = !currentComponent.properties.burned;
    if (currentComponent.type === "generator") {
    voltageInput.focus();
}
   switch(currentComponent.type){

    case "generator":
        icon.innerHTML = elecSVGs.generator;
        title.innerText = "Generator";
        subtitle.innerText = "Power Source";
        label.innerText = "Voltage";
        unit.innerText = "V";
        break;

    case "lamp":
        icon.innerHTML = elecSVGs.lamp;
        title.innerText = "Lamp";
        subtitle.innerText = "Electrical Load";
        label.innerText = "Resistance";
        unit.innerText = "Ω";
        break;

    case "resistor":
        icon.innerHTML = elecSVGs.resistor;
        title.innerText = "Resistor";
        subtitle.innerText = "Passive Component";
        label.innerText = "Resistance";
        unit.innerText = "Ω";
        break;
    case "ammeter":
        icon.innerHTML = elecSVGs.ammeter;
        title.innerText = "Ammeter";
        subtitle.innerText = "Current Measurement";
        label.innerText = "Current range";
        unit.innerText = "A";
        break;

    case "fuse":
       icon.innerHTML = elecSVGs.fuse;
       title.innerText = "Fuse";
       subtitle.innerText = "Overcurrent Protection";
       label.innerText = "Current rating";
       unit.innerText = "A";
       break;
    }
    

 voltageInput.style.display = "none";
currentInput.style.display = "none";
powerInput.style.display = "none";

if (currentComponent.type === "generator") {
   document.getElementById("prop-value").parentElement.style.display = "none";
   document.getElementById("prop-label").style.display = "none";
   document.getElementById("prop-unit").style.display = "none";
    voltageInput.style.display = "";
    currentInput.style.display = "";
    powerInput.style.display = "";

    voltageInput.value =
        currentComponent.properties.voltage ?? 12;

    currentInput.value =
        currentComponent.properties.maxCurrent ?? 5;

    powerInput.value =
        currentComponent.properties.maxPower ?? 60;
}

else {
  document.getElementById("prop-value").parentElement.style.display = "";
  document.getElementById("prop-label").style.display = "";
  document.getElementById("prop-unit").style.display = "";
    voltageInput.style.display = "none";
    currentInput.style.display = "none";
    powerInput.style.display = "none";
    const valueInput = document.getElementById('prop-value');
    if (currentComponent.type === 'lamp' || currentComponent.type === 'resistor') valueInput.value = currentComponent.properties.resistance;
    if (currentComponent.type === 'ammeter' || currentComponent.type === 'fuse') valueInput.value = currentComponent.properties.maxCurrent;
}

requestAnimationFrame(() => [...panel.querySelectorAll('input')].find(input => getComputedStyle(input).display !== 'none')?.focus());

}

window.repairCurrentElectricalComponent = function () {
    if (!currentComponent) return;
    currentComponent.properties.burned = false;
    currentComponent.element.classList.remove('burned');
    document.getElementById('prop-repair').hidden = true;
    showElecToast(`${componentTitlesForValidation(currentComponent.type)} repaired.`, 'success');
    checkCircuitState();
    pushCircuitHistory();
    saveCircuitState();
}

window.closeProperties = function () {
    const backdrop = document.getElementById("component-properties-backdrop");
    backdrop.classList.remove('active');
    backdrop.setAttribute('aria-hidden', 'true');
    currentComponent = null;
}

window.saveProperties = function () {
    if (!currentComponent) return;

if (currentComponent.type === "generator") {
    const voltage = parseFloat(document.getElementById("prop-voltage").value);
    const maxCurrent = parseFloat(document.getElementById("prop-current").value);
    const maxPower = parseFloat(document.getElementById("prop-power").value);
    if (![voltage, maxCurrent, maxPower].every(value => Number.isFinite(value) && value > 0)) {
        showElecToast('Generator values must be positive numbers.', 'error');
        return;
    }
    currentComponent.properties.voltage = voltage;
    currentComponent.properties.maxCurrent = maxCurrent;
    currentComponent.properties.maxPower = maxPower;

} else {

    const value = parseFloat(
        document.getElementById("prop-value").value
    );

    if (!Number.isFinite(value) || value <= 0) {
        showElecToast('Enter a positive component value.', 'error');
        document.getElementById('prop-value').focus();
        return;
    }

    if (currentComponent.type === "lamp")
        currentComponent.properties.resistance = value;

    if (currentComponent.type === "resistor")
        currentComponent.properties.resistance = value;

    if (currentComponent.type === "ammeter" || currentComponent.type === "fuse")
        currentComponent.properties.maxCurrent = value;

}

    closeProperties();
    checkCircuitState();
    pushCircuitHistory();
    saveCircuitState();
}

});