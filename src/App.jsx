import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Home, Play, RefreshCw, Star, Trophy, ArrowLeft, Grid, Music, Info, Mic, Save, Trash2, X, Square, Lock } from 'lucide-react';

// --- DATA CONFIGURATION ---
const VOWEL_DEFS = [
    { id: 'a', text: 'a', speak: 'a', type: 'standard' },
    { id: 'i', text: 'i', speak: 'i', type: 'standard' },
    { id: 'u', text: 'u', speak: 'u', type: 'standard' },
    { id: 'e_taling', text: 'e', speak: 'é', type: 'taling', label: 'Taling (é)' }, 
    { id: 'e_pepet', text: 'e', speak: 'uh', type: 'pepet', label: 'Pepet (ə)' },
    { id: 'o', text: 'o', speak: 'o', type: 'standard' }
];

const CONSONANTS_SET_1 = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
const CONSONANTS_SET_2 = ['m', 'n', 'p', 'r', 's', 't', 'w', 'y', 'z'];

const generateSyllables = (consonants) => {
    return consonants.map(c => 
        VOWEL_DEFS.map(v => ({
            id: c + '_' + v.id,      
            display: c + v.text,     
            speak: c + v.speak,      
            type: v.type,
            label: v.label
        }))
    );
};

const VOWEL_ROW = VOWEL_DEFS.map(v => ({
    id: 'v_' + v.id,
    display: v.text,
    speak: v.speak,
    type: v.type,
    label: v.label
}));

const ALL_DATA = [
    { id: 'vocal', title: 'Vokal', rows: [VOWEL_ROW] },
    { id: 'set1', title: 'KV Set 1 (B-L)', rows: generateSyllables(CONSONANTS_SET_1) },
    { id: 'set2', title: 'KV Set 2 (M-Z)', rows: generateSyllables(CONSONANTS_SET_2) }
];

const FLAT_SYLLABLES = [
    ...VOWEL_ROW,
    ...generateSyllables(CONSONANTS_SET_1).flat(),
    ...generateSyllables(CONSONANTS_SET_2).flat()
];

// --- AUDIO HELPERS ---

const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

// --- COMPONENTS ---

const PasskeyModal = ({ onClose, onSuccess }) => {
    const [input, setInput] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input === 'Abc2135') {
            onSuccess();
            onClose();
        } else {
            setError(true);
            setInput('');
            setTimeout(() => setError(false), 2000);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200 font-mali">
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl transform transition-all scale-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-700 flex items-center gap-2">
                        <Lock className="text-purple-600" /> Kod Guru
                    </h3>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500">
                        <X size={20} />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input 
                            type="password" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className={`w-full p-4 border-2 rounded-2xl text-lg outline-none transition-colors
                                ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-purple-400 focus:bg-purple-50'}
                            `}
                            placeholder="Kata Laluan"
                            autoFocus
                        />
                        {error && <p className="text-red-500 text-sm mt-2 font-bold ml-1">Kata laluan salah!</p>}
                    </div>
                    <button 
                        type="submit" 
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-2xl font-bold shadow-lg transition transform active:scale-95"
                    >
                        Masuk Studio
                    </button>
                </form>
            </div>
        </div>
    );
};

const RecordingModal = ({ item, onClose, onSave, existingAudio }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState(null);
    const [audioUrl, setAudioUrl] = useState(existingAudio || null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing mic:", err);
            alert("Sila benarkan akses mikrofon untuk merakam.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const playPreview = () => {
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.play();
        }
    };

    const handleSave = async () => {
        if (audioBlob) {
            const base64 = await blobToBase64(audioBlob);
            onSave(item.id, base64);
        } else if (existingAudio && audioUrl === existingAudio) {
            onClose(); 
        }
        onClose();
    };

    const handleDelete = () => {
        onSave(item.id, null); 
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 font-mali">
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-700">Rakam Suara: <span className="text-purple-600 text-2xl ml-2">{item.display}</span></h3>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20} /></button>
                </div>

                <div className="flex flex-col items-center gap-6 mb-8">
                    {!isRecording ? (
                        <button 
                            onClick={startRecording}
                            className="w-24 h-24 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition transform hover:scale-105"
                        >
                            <Mic size={40} />
                        </button>
                    ) : (
                        <button 
                            onClick={stopRecording}
                            className="w-24 h-24 rounded-full bg-gray-800 text-white flex items-center justify-center shadow-lg animate-pulse"
                        >
                            <Square size={40} />
                        </button>
                    )}
                    <p className="text-gray-500 text-sm">
                        {isRecording ? "Sedang Merakam..." : (audioUrl ? "Ada rakaman." : "Tekan mikrofon untuk mula.")}
                    </p>
                </div>

                {audioUrl && !isRecording && (
                    <div className="flex justify-center gap-4 mb-6">
                        <button onClick={playPreview} className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-xl font-bold hover:bg-blue-200">
                            <Play size={18} /> Dengar
                        </button>
                    </div>
                )}

                <div className="flex gap-3 border-t pt-4">
                    {audioUrl && (
                        <button onClick={handleDelete} className="flex-1 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 flex items-center justify-center gap-2">
                            <Trash2 size={18} /> Padam
                        </button>
                    )}
                    <button 
                        onClick={handleSave} 
                        disabled={!audioBlob && !existingAudio}
                        className="flex-1 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <Save size={18} /> Simpan
                    </button>
                </div>
            </div>
        </div>
    );
};

const LearnView = ({ onBack, recordings, setRecordings, playSound }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [recordingMode, setRecordingMode] = useState(false);
    const [showPasskey, setShowPasskey] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const handleItemClick = (item) => {
        if (recordingMode) {
            setSelectedItem(item);
        } else {
            playSound(item);
        }
    };

    const handleModeToggle = () => {
        if (recordingMode) {
            setRecordingMode(false);
        } else {
            setShowPasskey(true);
        }
    };

    const saveRecording = (id, base64Audio) => {
        const newRecordings = { ...recordings };
        if (base64Audio) {
            newRecordings[id] = base64Audio;
        } else {
            delete newRecordings[id];
        }
        setRecordings(newRecordings);
        try {
            localStorage.setItem('sukuKataRecordings', JSON.stringify(newRecordings));
        } catch (e) {
            console.error("Storage full or error", e);
            alert("Maaf, simpanan penuh.");
        }
    };

    return (
        <div className="flex flex-col h-full w-full mx-auto p-4 font-mali">
            {/* Header Area */}
            <div className="flex flex-col gap-4 mb-6">
                <div className="flex justify-between items-start w-full relative">
                    <button onClick={onBack} className="p-3 bg-white rounded-full shadow-lg hover:bg-gray-100 text-purple-600 shrink-0">
                        <ArrowLeft size={28} />
                    </button>
                    
                    {/* Centered Large Title */}
                    <div className="absolute left-0 right-0 top-2 flex justify-center pointer-events-none">
                        <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-purple-700 bg-white/90 px-8 py-3 rounded-full shadow-md backdrop-blur-sm pointer-events-auto">
                            Vokal dan Suku Kata KV
                        </h2>
                    </div>

                    <button 
                        onClick={handleModeToggle}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all shrink-0 z-10
                            ${recordingMode ? 'bg-red-500 text-white ring-4 ring-red-300' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        {recordingMode ? <><Mic size={24} /> Studio Mode</> : <><Lock size={20} className="text-gray-400"/> Studio Mode</>}
                    </button>
                </div>
            </div>

            {/* Spacer for Title layout */}
            <div className="h-12 md:h-16 lg:h-20"></div>

            {showPasskey && (
                <PasskeyModal 
                    onClose={() => setShowPasskey(false)} 
                    onSuccess={() => setRecordingMode(true)} 
                />
            )}

            {selectedItem && (
                <RecordingModal 
                    item={selectedItem} 
                    onClose={() => setSelectedItem(null)} 
                    onSave={saveRecording}
                    existingAudio={recordings[selectedItem.id]}
                />
            )}

            {/* Large Tabs */}
            <div className="flex justify-center gap-4 mb-6 overflow-x-auto py-2 w-full px-4">
                {ALL_DATA.map((set, idx) => (
                    <button 
                        key={set.id}
                        onClick={() => setActiveTab(idx)}
                        className={`px-8 py-4 rounded-3xl font-bold text-xl md:text-2xl transition-all shadow-lg flex-1 max-w-xs whitespace-nowrap
                            ${activeTab === idx 
                                ? 'bg-purple-500 text-white transform -translate-y-1 ring-4 ring-purple-200' 
                                : 'bg-white text-gray-500 hover:bg-purple-50 hover:text-purple-600'}`}
                    >
                        {set.title}
                    </button>
                ))}
            </div>

            {recordingMode && (
                <div className="bg-red-100 text-red-700 px-6 py-3 rounded-2xl mb-4 text-center font-bold text-lg animate-pulse mx-auto max-w-2xl shadow-sm border border-red-200">
                    Tekan mana-mana kotak untuk mula merakam suara anda.
                </div>
            )}

            <div className="bg-white rounded-[2.5rem] shadow-xl p-6 md:p-8 overflow-y-auto flex-1 border-8 border-purple-100 relative">
                <div className="grid gap-8 pb-8">
                    {ALL_DATA[activeTab].rows.map((row, rIdx) => (
                        <div key={rIdx} className="flex flex-wrap justify-center gap-3 md:gap-5">
                            {row.map((item, sIdx) => {
                                const hasCustomAudio = !!recordings[item.id];
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => handleItemClick(item)}
                                        title={item.label}
                                        className={`
                                            relative group w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 
                                            flex flex-col items-center justify-center 
                                            rounded-3xl shadow-md border-b-[6px] transition-all transform hover:scale-105 active:scale-95
                                            ${sIdx % 2 === 0 
                                                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' 
                                                : 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100'}
                                            ${recordingMode ? 'ring-4 ring-red-400 border-red-400' : ''}
                                        `}
                                    >
                                        <span className="text-3xl md:text-5xl font-bold">{item.display}</span>
                                        {item.type === 'taling' && <span className="absolute top-2 right-2 w-3 h-3 rounded-full bg-yellow-400/80"></span>}
                                        {item.type === 'pepet' && <span className="absolute top-2 right-2 w-3 h-3 rounded-full bg-gray-400/50"></span>}
                                        {hasCustomAudio && (
                                            <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1.5 shadow-sm z-10 border-2 border-white">
                                                <Mic size={14} />
                                            </div>
                                        )}
                                        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 text-xs text-current/50">
                                            {recordingMode ? <Mic size={16} /> : <Volume2 size={16} />}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const BubblePopGame = ({ onBack, playSound }) => {
    const [score, setScore] = useState(0);
    const [target, setTarget] = useState(null);
    const [bubbles, setBubbles] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const gameAreaRef = useRef(null);

    const startGame = () => {
        setScore(0);
        setBubbles([]);
        setIsPlaying(true);
        pickNewTarget();
    };

    const pickNewTarget = () => {
        const randomSyl = FLAT_SYLLABLES[Math.floor(Math.random() * FLAT_SYLLABLES.length)];
        setTarget(randomSyl);
        playSound(randomSyl, true);
    };

    useEffect(() => {
        if (!isPlaying) return;
        const spawnInterval = setInterval(() => {
            const id = Date.now();
            const isTarget = Math.random() > 0.6; 
            const item = (isTarget && target) 
                ? target 
                : FLAT_SYLLABLES[Math.floor(Math.random() * FLAT_SYLLABLES.length)];
            
            setBubbles(prev => [...prev, { 
                id, item, 
                left: Math.random() * 80 + 10,
                size: Math.random() * 40 + 90, // Large bubbles: 90px to 130px
                speed: Math.random() * 2 + 3
            }]);
        }, 1200);
        return () => clearInterval(spawnInterval);
    }, [isPlaying, target]);

    const popBubble = (id, item) => {
        if (item.id === target.id) {
            setScore(prev => prev + 1);
            setBubbles(prev => prev.filter(b => b.id !== id));
            pickNewTarget();
        }
    };

    useEffect(() => {
        if (!isPlaying) return;
        const cleanup = setInterval(() => {
            setBubbles(prev => prev.filter(b => (Date.now() - b.id) < 8000));
        }, 1000);
        return () => clearInterval(cleanup);
    }, [isPlaying]);

    return (
        <div className="h-full relative overflow-hidden bg-gradient-to-b from-cyan-200 to-blue-400 flex flex-col font-mali">
            <style>{`
                @keyframes floatUp {
                    0% { transform: translateY(0) scale(0.5); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-120vh) scale(1.1); opacity: 0; }
                }
                .bubble-anim { animation: floatUp 8s linear forwards; }
            `}</style>
            
            <div className="p-4 flex justify-between items-center z-10 bg-white/30 backdrop-blur-sm">
                <button onClick={onBack} className="p-2 bg-white rounded-full text-blue-600 shadow-md"><ArrowLeft /></button>
                <div className="text-2xl font-bold text-white drop-shadow-md">Skor: {score}</div>
                <div className="bg-white px-4 py-2 rounded-xl text-xl font-bold text-purple-600 shadow-lg animate-bounce cursor-pointer" onClick={() => target && playSound(target)}>
                    Cari: {target ? target.display : "?"} <Volume2 size={16} className="inline ml-1 opacity-50"/>
                </div>
            </div>

            {!isPlaying ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/20 backdrop-blur-sm p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl text-center transform scale-110 max-w-sm w-full">
                        <h2 className="text-4xl font-bold text-blue-500 mb-2">Main Buih!</h2>
                        <button onClick={startGame} className="bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 px-12 rounded-full shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center gap-2 mx-auto">
                            <Play fill="currentColor" /> Mula
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex-1 relative" ref={gameAreaRef}>
                    {bubbles.map(b => (
                        <button
                            key={b.id}
                            onClick={() => popBubble(b.id, b.item)}
                            style={{ left: `${b.left}%`, width: `${b.size}px`, height: `${b.size}px`, bottom: '-100px' }}
                            className="absolute bubble-anim rounded-full bg-white/90 border-4 border-blue-100 text-blue-600 font-bold text-4xl shadow-xl flex items-center justify-center transform active:scale-90"
                        >
                            {b.item.display}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const MemoryGame = ({ onBack, playSound }) => {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [solved, setSolved] = useState([]);
    const [disabled, setDisabled] = useState(false);
    const [won, setWon] = useState(false);

    const initializeGame = () => {
        const uniqueDisplayMap = new Map();
        const randomFull = [...FLAT_SYLLABLES].sort(() => 0.5 - Math.random());
        const selected = [];
        for (let s of randomFull) {
            if (!uniqueDisplayMap.has(s.display)) {
                uniqueDisplayMap.set(s.display, true);
                selected.push(s);
            }
            if (selected.length === 6) break;
        }

        const deck = [...selected, ...selected]
            .sort(() => 0.5 - Math.random())
            .map((item, idx) => ({ instanceId: idx, ...item }));
        
        setCards(deck);
        setFlipped([]);
        setSolved([]);
        setWon(false);
        setDisabled(false);
    };

    useEffect(() => { initializeGame(); }, []);

    const handleCardClick = (instanceId) => {
        if (disabled || flipped.includes(instanceId) || solved.includes(cards.find(c => c.instanceId === instanceId).id)) return;

        const newFlipped = [...flipped, instanceId];
        setFlipped(newFlipped);
        
        const clickedCard = cards.find(c => c.instanceId === instanceId);
        playSound(clickedCard);

        if (newFlipped.length === 2) {
            setDisabled(true);
            const [id1, id2] = newFlipped;
            const card1 = cards.find(c => c.instanceId === id1);
            const card2 = cards.find(c => c.instanceId === id2);

            if (card1.id === card2.id) {
                setSolved(prev => [...prev, card1.id]);
                setFlipped([]);
                setDisabled(false);
            } else {
                setTimeout(() => {
                    setFlipped([]);
                    setDisabled(false);
                }, 1000);
            }
        }
    };

    useEffect(() => { if (solved.length === 6) setWon(true); }, [solved]);

    return (
        <div className="h-full flex flex-col bg-purple-50 p-4 font-mali overflow-y-auto">
            <style>{`
                .perspective-1000 { perspective: 1000px; }
                .transform-style-3d { transform-style: preserve-3d; }
                .backface-hidden { backface-visibility: hidden; }
                .rotate-y-180 { transform: rotateY(180deg); }
            `}</style>
            <div className="flex justify-between items-center mb-4">
                <button onClick={onBack} className="p-2 bg-white rounded-full text-purple-600 shadow"><ArrowLeft /></button>
                <h2 className="text-xl md:text-2xl font-bold text-purple-700">Padanan Ingatan</h2>
                <button onClick={initializeGame} className="p-2 bg-white rounded-full text-purple-600 shadow"><RefreshCw /></button>
            </div>

            <div className="flex-1 flex items-center justify-center pb-8">
                {won ? (
                    <div className="text-center animate-bounce">
                        <Trophy size={80} className="text-yellow-400 mx-auto mb-4" />
                        <h3 className="text-4xl font-bold text-purple-800">Tahniah!</h3>
                        <button onClick={initializeGame} className="mt-6 bg-purple-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-purple-700 transition">Main Lagi</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-3 md:gap-4 w-full max-w-md mx-auto">
                        {cards.map(card => {
                            const isFlipped = flipped.includes(card.instanceId) || solved.includes(card.id);
                            return (
                                <div key={card.instanceId} className="aspect-[3/4] perspective-1000 cursor-pointer group" onClick={() => handleCardClick(card.instanceId)}>
                                    <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
                                        <div className="absolute w-full h-full bg-purple-400 rounded-xl flex items-center justify-center border-4 border-white shadow-md backface-hidden">
                                            <Star className="text-purple-200" fill="currentColor" size={32} />
                                        </div>
                                        <div className="absolute w-full h-full bg-white rounded-xl flex items-center justify-center text-3xl font-bold text-purple-700 border-4 border-purple-200 shadow-md backface-hidden rotate-y-180">
                                            {card.display}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const MainMenu = ({ setView }) => {
    return (
        <div className="h-full flex flex-col items-center justify-center bg-yellow-50 p-6 space-y-8 font-mali overflow-y-auto">
            <div className="text-center space-y-2 mt-auto md:mt-0">
                <h1 className="text-5xl md:text-6xl font-extrabold text-orange-500 tracking-wider drop-shadow-sm">
                    Vokal dan Suku Kata KV
                </h1>
                <p className="text-xl text-orange-400 font-medium">Belajar Sambil Bermain!</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-auto md:mb-0">
                <button onClick={() => setView('learn')} className="bg-white border-b-8 border-blue-200 hover:border-blue-300 p-6 rounded-3xl shadow-xl flex flex-col items-center gap-4 transition transform hover:-translate-y-2 active:scale-95">
                    <div className="bg-blue-100 p-4 rounded-full text-blue-500"><Grid size={48} /></div>
                    <span className="text-2xl font-bold text-gray-700">Carta Belajar</span>
                </button>

                <button onClick={() => setView('bubble')} className="bg-white border-b-8 border-cyan-200 hover:border-cyan-300 p-6 rounded-3xl shadow-xl flex flex-col items-center gap-4 transition transform hover:-translate-y-2 active:scale-95">
                    <div className="bg-cyan-100 p-4 rounded-full text-cyan-500"><Music size={48} /></div>
                    <span className="text-2xl font-bold text-gray-700">Main Buih</span>
                </button>

                <button onClick={() => setView('memory')} className="bg-white border-b-8 border-purple-200 hover:border-purple-300 p-6 rounded-3xl shadow-xl flex flex-col items-center gap-4 transition transform hover:-translate-y-2 active:scale-95">
                    <div className="bg-purple-100 p-4 rounded-full text-purple-500"><Star size={48} /></div>
                    <span className="text-2xl font-bold text-gray-700">Ingatan</span>
                </button>
            </div>

            <div className="text-center text-gray-400 text-sm p-4">
                Khas untuk kanak-kanak prasekolah
            </div>
        </div>
    );
};

export default function App() {
    const [view, setView] = useState('menu'); 
    const [recordings, setRecordings] = useState({});

    // Load recordings from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem('sukuKataRecordings');
            if (saved) {
                setRecordings(JSON.parse(saved));
            }
        } catch (e) {
            console.error("Failed to load recordings", e);
        }
    }, []);

    const playSound = (item, force = false) => {
        // 1. Check for custom recording
        if (recordings[item.id]) {
            const audio = new Audio(recordings[item.id]);
            audio.play();
            return;
        }

        // 2. Fallback to TTS
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(item.speak);
            utterance.lang = 'ms-MY';
            utterance.rate = 0.85; 
            
            const voices = window.speechSynthesis.getVoices();
            const msVoice = voices.find(v => v.lang === 'ms-MY' || v.lang === 'id-ID');
            if (msVoice) utterance.voice = msVoice;
            
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Mali:wght@400;500;600;700&display=swap');
                .font-mali { font-family: 'Mali', cursive; }
            `}</style>
            <div className="w-full h-screen bg-white overflow-hidden font-mali">
                {view === 'menu' && <MainMenu setView={setView} />}
                {view === 'learn' && <LearnView onBack={() => setView('menu')} recordings={recordings} setRecordings={setRecordings} playSound={playSound} />}
                {view === 'bubble' && <BubblePopGame onBack={() => setView('menu')} playSound={playSound} />}
                {view === 'memory' && <MemoryGame onBack={() => setView('menu')} playSound={playSound} />}
            </div>
        </>
    );
}
