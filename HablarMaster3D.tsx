import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as THREE from 'three';
import { 
  Ship, 
  Anchor, 
  Compass, 
  Waves, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  RotateCcw, 
  Trophy,
  BookOpen,
  Navigation,
  Wind,
  Play,
  Map as MapIcon,
  Package
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Simulation logic for 3D Sea ---

const SeaScene = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a192f); // Deep oceanic blue

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);

    const seaGeometry = new THREE.PlaneGeometry(100, 100, 50, 50);
    const seaMaterial = new THREE.MeshPhongMaterial({
      color: 0x1e3a8a,
      shininess: 100,
      flatShading: true,
      transparent: true,
      opacity: 0.6
    });
    const sea = new THREE.Mesh(seaGeometry, seaMaterial);
    sea.rotation.x = -Math.PI / 2;
    scene.add(sea);

    const ship = new THREE.Group();
    const hullGeometry = new THREE.BoxGeometry(2, 0.8, 4);
    const hullMaterial = new THREE.MeshPhongMaterial({ color: 0x451a03 });
    const hull = new THREE.Mesh(hullGeometry, hullMaterial);
    ship.add(hull);

    const cabinGeometry = new THREE.BoxGeometry(1.2, 0.6, 1.2);
    const cabin = new THREE.Mesh(cabinGeometry, hullMaterial);
    cabin.position.y = 0.7;
    ship.add(cabin);

    const mastGeometry = new THREE.CylinderGeometry(0.05, 0.05, 3);
    const mast = new THREE.Mesh(mastGeometry, hullMaterial);
    mast.position.y = 1.5;
    ship.add(mast);

    const sailGeometry = new THREE.PlaneGeometry(1.5, 2);
    const sailMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const sail = new THREE.Mesh(sailGeometry, sailMaterial);
    sail.position.y = 2;
    sail.position.z = 0.1;
    ship.add(sail);

    scene.add(ship);

    let frame = 0;
    const animate = () => {
      frame += 0.01;
      requestAnimationFrame(animate);
      const positions = sea.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        // @ts-ignore
        positions[i + 2] = Math.sin(x / 5 + frame) * 0.5 + Math.cos(y / 5 + frame) * 0.5;
      }
      sea.geometry.attributes.position.needsUpdate = true;
      ship.position.y = Math.sin(frame) * 0.2 + 0.2;
      ship.rotation.z = Math.sin(frame * 0.5) * 0.05;
      ship.rotation.x = Math.cos(frame * 0.5) * 0.03;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) mountRef.current.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0 opacity-30 mix-blend-screen" />;
};

// --- Types ---

interface Scenario {
  id: number;
  prompt: string;
  context: string;
  correct: string;
  options: string[];
  explanation: string;
  x: number;
  y: number;
}

// --- Data ---

const HABLAR_SCENARIOS: Scenario[] = [
  { id: 1, prompt: "Yo _______ español.", context: "Ես խոսում եմ իսպաներեն:", correct: "hablo", options: ["hablo", "hablas", "habla"], explanation: "1-ին դեմքի (Yo) վերջավորությունը -o է:", x: 10, y: 80 },
  { id: 2, prompt: "Tú _______ muy bien.", context: "Դու շատ լավ ես խոսում:", correct: "hablas", options: ["hablo", "hablas", "hablan"], explanation: "2-րդ դեմքի (Tú) վերջավորությունը -as է:", x: 25, y: 70 },
  { id: 3, prompt: "Él _______ con su amigo.", context: "Նա խոսում է իր ընկերոջ հետ:", correct: "habla", options: ["habla", "hablan", "hablamos"], explanation: "3-րդ դեմքի (Él/Ella) վերջավորությունը -a է:", x: 15, y: 55 },
  { id: 4, prompt: "Nosotros _______ in clase.", context: "Մենք խոսում ենք դասարանում:", correct: "hablamos", options: ["hablamos", "habláis", "hablan"], explanation: "1-ին դեմք հոգնակիի (Nosotros) վերջավորությունը -amos է:", x: 35, y: 45 },
  { id: 5, prompt: "Vosotros _______ despacio.", context: "Դուք (Իսպանիայում) դանդաղ եք խոսում:", correct: "habláis", options: ["habláis", "hablamos", "hablan"], explanation: "2-րդ դեմք հոգնակիի (Vosotros) վերջավորությունը -áis է:", x: 50, y: 55 },
  { id: 6, prompt: "Ellos _______ mucho.", context: "Նրանք շատ են խոսում:", correct: "hablan", options: ["habla", "hablas", "hablan"], explanation: "3-րդ դեմք հոգնակիի (Ellos/Ustedes) վերջավորությունը -an է:", x: 65, y: 40 },
  { id: 7, prompt: "Ella _______ por téléphone.", context: "Նա (իգական) խոսում է հեռախոսով:", correct: "habla", options: ["habla", "hablo", "hablas"], explanation: "Ella-ի համար օգտագործվում է 3-րդ դեմքի -a վերջավորությունը:", x: 45, y: 30 },
  { id: 8, prompt: "Usted _______ español.", context: "Դուք (հարգալից) խոնարհում եք:", correct: "habla", options: ["habla", "hablas", "hablo"], explanation: "Usted-ը (հարգալից եզակի) խոնարհվում է ինչպես 3-րդ դեմքը:", x: 25, y: 25 },
  { id: 9, prompt: "Ustedes _______ inglés.", context: "Դուք (հոգնակի) խոսում եք անգլերեն:", correct: "hablan", options: ["hablan", "habláis", "hablamos"], explanation: "Ustedes-ը (հոգնակի) խոնարհվում է ինչպես 3-րդ դեմք հոգնակին:", x: 10, y: 15 },
  { id: 10, prompt: "Nosotras _______ juntas.", context: "Մենք (իգական) միասին ենք խոսում:", correct: "hablamos", options: ["hablamos", "hablan", "habláis"], explanation: "Nosotras-ը խոնարհվում է ինչպես Nosotros-ը:", x: 30, y: 10 },
  { id: 11, prompt: "Maria _______ catalán.", context: "Մարիան խոսում է կատալոներեն:", correct: "habla", options: ["hablo", "habla", "hablan"], explanation: "Maria-ն 3-րդ դեմք է (Ella):", x: 50, y: 12 },
  { id: 12, prompt: "Jose y yo _______.", context: "Խոսեն և ես խոսում ենք:", correct: "hablamos", options: ["hablamos", "habla", "hablan"], explanation: "Jose y yo = Nosotros (Մենք):", x: 65, y: 22 },
  { id: 13, prompt: "Mis parents _______.", context: "Իմ ծնողները խոսում են:", correct: "hablan", options: ["habla", "hablan", "hablas"], explanation: "Mis parents = Ellos (Նրանք):", x: 80, y: 15 },
  { id: 14, prompt: "Tύ y él _______.", context: "Դու և նա խոսում եք (Իսպանիայում):", correct: "habláis", options: ["habla", "habláis", "hablo"], explanation: "Tú y él = Vosotros (Դուք):", x: 88, y: 35 },
  { id: 15, prompt: "Yo no _______ portugués.", context: "Ես չեմ խոսում պորտուգալերեն:", correct: "hablo", options: ["hablo", "habla", "hablan"], explanation: "Yo միշտ վերջանում է -o-ով:", x: 70, y: 48 },
  { id: 16, prompt: "Los niños _______.", context: "Երեխաները խոսում են:", correct: "hablan", options: ["habla", "hablan", "hablamos"], explanation: "Los niños = Ellos (Նրանք):", x: 85, y: 62 },
  { id: 17, prompt: "Tu hermana _______.", context: "Քո քույրը խոսում է:", correct: "habla", options: ["hablo", "habla", "hablas"], explanation: "Tu hermana = Ella (Նա):", x: 70, y: 75 },
  { id: 18, prompt: "Nosotros siempre _______.", context: "Մենք միշտ խոսում ենք:", correct: "hablamos", options: ["hablamos", "hablan", "habla"], explanation: "Nosotros = -amos:", x: 55, y: 88 },
  { id: 19, prompt: "Ustedes _______ ahora.", context: "Դուք հիմա եք խոսում:", correct: "hablan", options: ["hablo", "habla", "hablan"], explanation: "Ustedes = -an:", x: 35, y: 92 },
  { id: 20, prompt: "Ana _______ italiano.", correct: "habla", options: ["hablo", "habla", "hablas"], context: "Աննան խոսում է իտալերեն:", explanation: "Ana-ն 3-րդ դեմք է:", x: 15, y: 90 }
];

const TREASURE_WORDS = [
  { sp: "Hola", am: "Բարև" },
  { sp: "Gracias", am: "Շնորհակալություն" },
  { sp: "Amor", am: "Սեր" },
  { sp: "Amigo", am: "Ընկեր" },
  { sp: "Familia", am: "Ընտանիք" },
  { sp: "Sol", am: "Արև" },
  { sp: "Mar", am: "Ծով" },
  { sp: "Luna", am: "Լուսին" },
  { sp: "Casa", am: "Տուն" },
  { sp: "Libro", am: "Գիրք" },
  { sp: "Agua", am: "Ջուր" },
  { sp: "Comida", am: "Ուտելիք" },
  { sp: "Perro", am: "Շուն" },
  { sp: "Gato", am: "Կատու" },
  { sp: "Flor", am: "Ծաղիկ" },
  { sp: "Tiempo", am: "Ժամանակ" },
  { sp: "Vida", am: "Կյանք" },
  { sp: "Mundo", am: "Աշխարհ" },
  { sp: "Felicidad", am: "Երջանկություն" },
  { sp: "Viaje", am: "Ճանապարհորդություն" }
];

export default function HablarMasterAdventure() {
  const [view, setView] = useState<'intro' | 'map' | 'game' | 'treasure' | 'result'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [revealedWord, setRevealedWord] = useState<{sp: string, am: string} | null>(null);

  const scenario = HABLAR_SCENARIOS[currentIdx];

  const handleAnswer = (option: string) => {
    if (showFeedback) return;
    setSelectedOption(option);
    setShowFeedback(true);
    if (option === scenario.correct) {
      setScore(s => s + 1);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 } });
    }
  };

  const handleNext = () => {
    const isCorrect = selectedOption === scenario.correct;
    
    // Unlock next level regardless of correctness as requested ("идёшь дальше")
    if (!completedLevels.includes(currentIdx)) {
      setCompletedLevels(prev => [...prev, currentIdx]);
    }

    setShowFeedback(false);
    setSelectedOption(null);

    if (isCorrect) {
      // Pick a treasure word logic - will be picked when clicking the chest
      setView('treasure');
    } else {
      // If wrong, just go to next or results
      if (currentIdx + 1 < HABLAR_SCENARIOS.length) {
        setCurrentIdx(currentIdx + 1);
        setView('map');
      } else {
        setView('result');
      }
    }
  };

  const closeTreasure = () => {
    if (currentIdx + 1 < HABLAR_SCENARIOS.length) {
      setCurrentIdx(currentIdx + 1);
      setView('map');
    } else {
      setView('result');
    }
    setRevealedWord(null);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans relative overflow-hidden flex flex-col items-center">
      
      <SeaScene />

      <div className="max-w-4xl w-full z-10 p-4 space-y-4 md:mt-6">
        
        <header className="bg-blue-950/40 backdrop-blur-xl p-3 md:p-6 rounded-[2rem] border border-white/10 flex justify-between items-center shadow-2xl">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-14 md:h-14 bg-gradient-to-br from-orange-500 to-yellow-400 rounded-2xl flex items-center justify-center text-indigo-950 shadow-xl border-b-2 md:border-b-4 border-yellow-700">
                 <Ship size={24} />
              </div>
              <div>
                 <h1 className="text-xs md:text-2xl font-black italic text-white leading-none tracking-tight uppercase">HABLAR <span className="text-yellow-400">MAP</span></h1>
                 <p className="hidden md:block text-[10px] font-black text-cyan-400 uppercase tracking-widest mt-1 italic">Treasure Expedition</p>
              </div>
           </div>
           
           {(view === 'game' || view === 'map' || view === 'treasure') && (
            <div className="flex items-center gap-3 md:gap-6 px-4 py-1.5 md:px-6 md:py-2 bg-black/40 rounded-full border border-white/5">
                <div className="flex items-center gap-2">
                  <Navigation size={14} className="text-cyan-400" />
                  <span className="text-[10px] md:text-xl font-black italic">{currentIdx + 1}/20</span>
                </div>
                <div className="w-px h-4 bg-white/10" />
                <div className="flex items-center gap-2 text-yellow-400">
                    <Trophy size={14} />
                    <span className="text-[10px] md:text-xl font-black italic">{score}</span>
                </div>
            </div>
           )}
        </header>

        <main className="min-h-[400px] flex flex-col justify-center relative">
          <AnimatePresence mode="wait">
            
            {view === 'intro' && (
              <motion.div 
                key="intro"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="text-center space-y-8"
              >
                 <div className="space-y-4">
                    <h2 className="text-3xl md:text-8xl font-black italic text-white tracking-tighter leading-none uppercase">
                       ԳԱՆՁԵՐԻ <br /> <span className="text-orange-500">ՔԱՐՏԵԶ</span>
                    </h2>
                    <p className="text-[10px] md:text-xl font-bold text-blue-200 max-w-lg mx-auto italic leading-relaxed px-6">
                       Գտիր բոլոր թաքնված սնդուկները քարտեզի վրա և սովորիր իսպաներեն բայի խոնարհումը:
                    </p>
                 </div>

                 <div className="bg-blue-900/30 backdrop-blur-xl p-6 md:p-10 rounded-[3rem] border border-white/5 mx-4 flex flex-col md:flex-row gap-6 items-center">
                    <div className="flex-1 space-y-2 text-left">
                       <h3 className="text-base md:text-2xl font-black text-yellow-400 italic uppercase">Կարգադրություններ․</h3>
                       <ul className="grid grid-cols-2 gap-x-6 gap-y-1 font-black text-[9px] md:text-base italic text-blue-100">
                          <li>Yo -O</li>
                          <li>Tú -AS</li>
                          <li>Él/Ella -A</li>
                          <li>Nosotros -AMOS</li>
                          <li>Vosotros -ÁIS</li>
                          <li>Ellos/Ustedes -AN</li>
                       </ul>
                    </div>
                    <div className="w-px h-12 bg-white/10 hidden md:block" />
                    <div className="flex flex-col items-center gap-2">
                        <MapIcon size={32} className="text-cyan-400" />
                        <p className="text-[7px] md:text-xs font-bold text-cyan-300 uppercase tracking-widest italic text-center leading-tight">
                           Շարժվիր քարտեզով <br /> դեպի նոր մակարդակներ
                        </p>
                    </div>
                 </div>

                 <button 
                  onClick={() => setView('map')}
                  className="px-8 py-4 md:px-16 md:py-8 bg-gradient-to-b from-orange-400 to-orange-600 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 italic text-[10px] md:text-2xl mx-auto"
                 >
                   Բացել քարտեզը <Play size={16} />
                 </button>
              </motion.div>
            )}

            {view === 'map' && (
              <motion.div 
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative w-full aspect-square md:aspect-video bg-blue-950/20 backdrop-blur-md rounded-[3rem] border-4 border-white/5 overflow-hidden shadow-2xl"
              >
                {/* Vintage map background */}
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,_white_1px,_transparent_1px)] bg-[size:30px_30px]" />
                
                {/* Level Nodes */}
                {HABLAR_SCENARIOS.map((s, idx) => {
                  const isCompleted = completedLevels.includes(idx);
                  const isCurrent = currentIdx === idx;
                  const isLocked = idx > completedLevels.length;

                  return (
                    <motion.div
                      key={idx}
                      className="absolute"
                      style={{ 
                        left: `${s.x}%`, 
                        top: `${s.y}%`, 
                        transform: 'translate(-50%, -50%)'
                      }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <button
                        onClick={() => {
                          if (!isLocked) {
                            setCurrentIdx(idx);
                            setView('game');
                          }
                        }}
                        disabled={isLocked}
                        className={`group relative flex items-center justify-center transition-all 
                          ${isCurrent ? 'z-20 scale-125' : 'z-10'}
                          ${isLocked ? 'grayscale opacity-30 cursor-not-allowed' : 'hover:scale-110'}
                        `}
                      >
                         <div className={`w-8 h-8 md:w-14 md:h-14 rounded-2xl md:rounded-3xl border-2 flex items-center justify-center shadow-lg transition-all
                           ${isCompleted ? 'bg-emerald-500 border-emerald-400 shadow-emerald-500/20' : isCurrent ? 'bg-orange-500 border-yellow-400 shadow-orange-500/40' : 'bg-blue-900 border-white/20'}
                         `}>
                            {isCompleted ? <Anchor size={16} /> : isCurrent ? <Ship size={20} className="animate-pulse" /> : <div className="w-2 h-2 bg-white/40 rounded-full" />}
                         </div>
                         
                         {isCurrent && (
                            <div className="absolute -top-6 bg-white text-indigo-950 py-0.5 px-2 rounded-full text-[6px] font-black uppercase whitespace-nowrap shadow-xl border border-indigo-100">
                               ՆԱՎՆ ԱՅՍՏԵՂ Է!
                            </div>
                         )}
                         <div className="absolute -bottom-4 text-[6px] md:text-[8px] font-black opacity-40 uppercase tracking-widest">{idx + 1}</div>
                      </button>
                    </motion.div>
                  )
                })}

                <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                   <div className="bg-black/60 backdrop-blur-xl px-6 py-2 rounded-full border border-white/10 text-[8px] font-black text-yellow-400 uppercase tracking-widest flex items-center gap-3">
                      <Compass size={12} /> Ընտրիր սնդուկը քարտեզի վրա
                   </div>
                </div>
              </motion.div>
            )}

            {view === 'game' && (
              <motion.div 
                 key="game"
                 initial={{ opacity: 0, y: 30 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 1.05 }}
                 className="space-y-4 md:space-y-8 px-2"
              >
                  <div className="bg-white p-6 md:p-14 rounded-[2.5rem] md:rounded-[3rem] border-b-6 md:border-b-[12px] border-slate-200 shadow-2xl space-y-6 md:space-y-10 text-slate-800">
                     <div className="text-center space-y-1">
                        <p className="text-blue-500 font-black uppercase text-[7px] md:text-sm tracking-widest italic">{scenario.context}</p>
                        <h3 className="text-xl md:text-6xl font-black italic tracking-tighter uppercase leading-tight">
                          {scenario.prompt}
                        </h3>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {scenario.options.map((option, i) => (
                          <button
                            key={i}
                            onClick={() => handleAnswer(option)}
                            disabled={showFeedback}
                            className={`py-3 md:py-8 rounded-xl md:rounded-[2.5rem] border-b-2 md:border-b-8 transition-all font-black text-xs md:text-2xl italic uppercase tracking-widest
                              ${showFeedback 
                                ? option === scenario.correct 
                                  ? 'bg-emerald-500 border-emerald-700 text-white shadow-xl translate-y-0.5 md:translate-y-1' 
                                  : selectedOption === option 
                                    ? 'bg-rose-500 border-rose-700 text-white translate-y-0.5 md:translate-y-1' 
                                    : 'bg-slate-100 border-transparent text-slate-300'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-orange-50 hover:border-orange-500 hover:text-orange-600'
                              }
                            `}
                          >
                             {option}
                          </button>
                        ))}
                     </div>

                     {showFeedback && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-4 pt-4 border-t border-slate-100"
                        >
                           <div className="flex items-start gap-3">
                              <div className={`p-1.5 md:p-4 rounded-xl ${selectedOption === scenario.correct ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                 {selectedOption === scenario.correct ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                              </div>
                              <div className="space-y-0.5">
                                 <p className="font-black text-[7px] md:text-[10px] uppercase tracking-widest text-blue-400">ԿԱՊԻՏԱՆԻ ՀՈՒՇՈՒՄԸ</p>
                                 <p className="text-[10px] md:text-lg font-bold italic text-slate-600">{scenario.explanation}</p>
                              </div>
                           </div>

                           <div className="flex gap-2">
                             <button 
                               onClick={() => setView('map')}
                               className="flex-1 py-3 md:py-6 bg-slate-100 text-slate-600 rounded-xl md:rounded-2xl font-black uppercase text-[8px] tracking-widest hover:bg-slate-200"
                             >
                                ՔԱՐՏԵԶ
                             </button>
                             <button 
                               onClick={handleNext}
                               className="flex-[2] py-3 md:py-6 bg-indigo-950 text-white rounded-xl md:rounded-2xl font-black uppercase text-[9px] md:text-lg tracking-widest shadow-xl hover:bg-orange-600 italic flex items-center justify-center gap-2"
                             >
                                {currentIdx === HABLAR_SCENARIOS.length - 1 && selectedOption === scenario.correct ? 'ԱՎԱՐՏԻՆ' : 'Հաջորդ սունդուկը'} <ChevronRight size={16} />
                             </button>
                           </div>
                        </motion.div>
                     )}
                  </div>
              </motion.div>
            )}

            {view === 'treasure' && (
              <motion.div 
                 key="treasure"
                 initial={{ opacity: 0, scale: 0.8 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 1.1 }}
                 className="flex flex-col items-center justify-center space-y-8"
              >
                 {!revealedWord ? (
                    <>
                      <div className="text-center space-y-2">
                        <h2 className="text-2xl md:text-5xl font-black italic text-yellow-400 uppercase tracking-tighter shadow-sm uppercase underline underline-offset-8">ՃԻՇՏ Է!</h2>
                        <p className="text-[10px] md:text-xl font-bold text-blue-200 italic uppercase">Ընտրիր 1 սնդուկ՝ գանձը ստանալու համար</p>
                      </div>
                      <div className="flex gap-4 md:gap-12">
                         {[1, 2, 3].map((id) => (
                           <motion.button
                             key={id}
                             whileHover={{ scale: 1.1, rotate: id % 2 === 0 ? 5 : -5 }}
                             whileTap={{ scale: 0.9 }}
                             onClick={() => setRevealedWord(TREASURE_WORDS[Math.floor(Math.random() * TREASURE_WORDS.length)])}
                             className="w-20 h-20 md:w-44 md:h-44 bg-gradient-to-b from-orange-400 to-yellow-600 rounded-3xl border-b-6 md:border-b-12 border-yellow-800 shadow-2xl flex items-center justify-center text-indigo-950 hover:from-yellow-400 hover:to-yellow-300 transition-all group"
                           >
                              <Package size={40} className="md:size-80 opacity-60 group-hover:opacity-100" />
                           </motion.button>
                         ))}
                      </div>
                    </>
                 ) : (
                    <motion.div 
                      key="revealed"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white p-8 md:p-16 rounded-[3rem] border-b-[10px] border-slate-200 shadow-2xl space-y-6 md:space-y-10 text-slate-800 w-full max-w-lg text-center"
                    >
                        <div className="space-y-4">
                           <div className="w-16 h-16 md:w-24 md:h-24 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 mx-auto border-4 border-yellow-200">
                              <BookOpen size={32} className="md:size-48" />
                           </div>
                           <p className="text-blue-500 font-black uppercase text-[8px] md:text-sm tracking-widest italic">ՆՈՐ ԳԱՆՁ-ԲԱՌ</p>
                           <h3 className="text-3xl md:text-7xl font-black italic tracking-tighter uppercase leading-tight text-indigo-950">
                             {revealedWord.sp}
                           </h3>
                           <div className="h-1 w-20 bg-slate-100 mx-auto rounded-full" />
                           <p className="text-xl md:text-4xl font-bold italic text-slate-500 uppercase">{revealedWord.am}</p>
                        </div>
                        <button 
                          onClick={closeTreasure}
                          className="w-full py-4 md:py-8 bg-orange-500 text-white rounded-2xl md:rounded-[2rem] font-black uppercase text-[10px] md:text-xl tracking-widest shadow-xl hover:bg-orange-600 italic flex items-center justify-center gap-3 active:scale-95 transition-transform"
                        >
                           ՇԱՐՈՒՆԱԿԵԼ ՔԱՐՏԵԶՈՎ <ChevronRight size={20} />
                        </button>
                    </motion.div>
                 )}
              </motion.div>
            )}

            {view === 'result' && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-8 py-8"
              >
                  <div className="relative inline-block">
                    <motion.div 
                      animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                      transition={{ repeat: Infinity, duration: 4 }}
                      className="w-32 h-32 md:w-60 md:h-60 bg-gradient-to-t from-yellow-500 to-yellow-300 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl flex items-center justify-center border-b-6 md:border-b-8 border-yellow-800"
                    >
                       <Trophy size={60} className="md:size-120 text-indigo-950" />
                    </motion.div>
                  </div>

                  <div className="space-y-4">
                     <h2 className="text-3xl md:text-8xl font-black text-white italic tracking-tighter uppercase leading-none">ԳԱՆՁԵՐԸ ՔՈՆՆ ԵՆ!</h2>
                     <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[3rem] border border-white/10 inline-block px-10 md:px-20">
                        <div className="flex items-baseline gap-2">
                           <span className="text-5xl md:text-[10rem] font-black italic text-white leading-none tracking-tighter">{score}</span>
                           <span className="text-xl md:text-5xl font-black text-blue-900 italic">/ {HABLAR_SCENARIOS.length}</span>
                        </div>
                     </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center px-6">
                     <button 
                       onClick={() => {
                         setCurrentIdx(0);
                         setScore(0);
                         setCompletedLevels([]);
                         setView('map');
                       }}
                       className="px-8 py-4 md:px-16 md:py-8 bg-orange-500 text-white rounded-[2rem] font-black uppercase text-[10px] md:text-xl tracking-widest shadow-2xl flex items-center justify-center gap-3 italic"
                     >
                       <RotateCcw size={16} /> ԿՐԿՆԵԼ
                     </button>
                     <button 
                       onClick={() => setView('intro')}
                       className="px-8 py-4 md:px-16 md:py-8 bg-white/10 backdrop-blur-xl text-white rounded-[2rem] border border-white/10 font-black uppercase text-[10px] md:text-xl tracking-widest flex items-center justify-center gap-3 italic"
                     >
                        ՄՈՒՏՔ
                     </button>
                  </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        <footer className="py-8 opacity-30 flex flex-col items-center gap-2 mt-8">
           <div className="flex items-center gap-4">
              <Waves size={14} className="text-cyan-400" />
              <div className="h-px w-20 bg-white/10" />
              <Anchor size={14} className="text-white/40" />
              <div className="h-px w-20 bg-white/10" />
              <Waves size={14} className="text-cyan-400" />
           </div>
           <p className="text-[7px] font-black text-blue-400 uppercase tracking-[0.4em] italic leading-none">TREASURE MAP • ADVENTURE EDITION</p>
        </footer>

      </div>
    </div>
  );
}
