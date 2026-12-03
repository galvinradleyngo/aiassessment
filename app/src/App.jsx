import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Zap, 
  BrainCircuit, 
  Eye, 
  ArrowRight, 
  CheckCircle2,
  Scale,
  RotateCcw,
  Plus,
  Trash2,
  Info,
  MessageSquare,
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  BookOpen,
  Target,
  HelpCircle,
  Download,
  FileText,
  Copy,
  UserCheck,
  ShieldAlert,
  Users,
  Search,
  ListTodo,
  Lock,
  Unlock,
  Repeat,
  GraduationCap,
  School
} from 'lucide-react';


const GRADE_LEVELS = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7 and above'];
const K3_GRADE_LEVELS = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3'];
// Update this date with every change to the app.
const LAST_UPDATED = 'December 3, 2026';
const EDITION_STORAGE_KEY = 'aiResponsiveEdition';

// Turns pasted spreadsheet/table text into one string per row. Rows are separated by line breaks
// and cells by tabs (as copied from Excel, Google Sheets, Word or web tables). Cells in quotes may
// contain line breaks (Excel does this), so those breaks do not start a new row.
const parsePastedRows = (text) => {
  const rows = [];
  let cells = [];
  let cell = '';
  let inQuotes = false;
  const endCell = () => { cells.push(cell); cell = ''; };
  const endRow = () => {
    endCell();
    const joined = cells.map((c) => c.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' ');
    if (joined) rows.push(joined);
    cells = [];
  };
  const src = text.replace(/\r\n?/g, '\n');
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') inQuotes = true;
    else if (ch === '\t') endCell();
    else if (ch === '\n') endRow();
    else cell += ch;
  }
  endRow();
  return rows;
};

const AI_LITERACY_SKILLS = [
  {
    id: 'Understanding AI Fundamentals',
    title: 'Understanding AI Fundamentals',
    description: 'Understand foundational knowledge of how AI systems are trained, how they operate, and where they are typically applied.'
  },
  {
    id: 'AI Output Evaluation',
    title: 'AI Output Evaluation',
    description: 'Critically analyse, verify, and improve AI-generated content (e.g., accuracy, relevance, appropriateness).'
  },
  {
    id: 'Input Design and Information Quality',
    title: 'Input Design and Information Quality',
    description: 'Critically design, structure, and refine inputs (e.g. prompts and datasets) to improve the accuracy, relevance, and creativity of AI-generated outputs.'
  },
  {
    id: 'AI Bias & Limitation Awareness',
    title: 'AI Bias & Limitation Awareness',
    description: 'Identify potential biases, reliability issues, and limitations of AI tools, and apply strategies to mitigate them.'
  },
  {
    id: 'AI Integration & Application',
    title: 'AI Integration & Application',
    description: 'Effectively use AI tools to address domain-specific tasks, support problem-solving, and enhance workflow efficiency.'
  },
  {
    id: 'AI Ethics & Responsible Use',
    title: 'AI Ethics & Responsible Use',
    description: 'Understand and apply ethical principles and consider issues such as fairness, privacy, transparency, and accountability in AI use.'
  },
  {
    id: 'AI Reflection & Metacognition',
    title: 'AI Reflection & Metacognition',
    description: "Reflect on AI's role in the thinking, learning, or creating process, including its impact on decision-making and understanding."
  }
];

const App = () => {
  const [step, setStep] = useState(1);
  // Edition (basic or higher ed). Only this preference is remembered on the device, never the entries.
  const [edition, setEdition] = useState(() => {
    try {
      const saved = window.localStorage.getItem(EDITION_STORAGE_KEY);
      return saved === 'basic' || saved === 'higher' ? saved : null;
    } catch {
      return null;
    }
  });
  const isBasicEd = edition === 'basic';
  const chooseEdition = (value) => {
    setEdition(value);
    try {
      window.localStorage.setItem(EDITION_STORAGE_KEY, value);
    } catch {
      // Storage unavailable (private mode, blocked): the choice just applies to this visit.
    }
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (
    typeof window === 'undefined' ? true : window.innerWidth >= 1024
  ));
  const [data, setData] = useState({
    courseName: '',
    gradeLevel: '',
    subject: '',
    learningOutcomes: ['', ''], 
    tasks: ['', '', '', ''], 
    assessmentType: '', 
    integratedSubtype: '', 
    essentialTaskIndices: [], 
    humanCompetencyStrategy: '', 
    integrityProvisions: '',
    submissionRequirements: '', 
    integrationFocus: '',
    criticalEngagement: '', 
    redesignedTasks: [
      { task: '', usage: 'AI Expected' },
      { task: '', usage: 'AI Expected' },
      { task: '', usage: 'AI Expected' }
    ],
    aiLiteracySkills: [],
    preAiSkillsDeveloped: '',
    preAiLiteracySkills: [],
    preAiSkillsExplanation: '',
  });

  const blueprintRef = useRef(null);
  const mainRef = useRef(null);
  const [showPrivacyNote, setShowPrivacyNote] = useState(true);
  const [showTasksModal, setShowTasksModal] = useState(false);
  const tasksCloseRef = useRef(null);

  // Task review pop-up: Escape closes it, and focus moves to its close button when it opens.
  useEffect(() => {
    if (!showTasksModal) return undefined;
    tasksCloseRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') setShowTasksModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showTasksModal]);

  // The pop-up only makes sense on the steps that refer to the tasks.
  useEffect(() => {
    if (step < 6 || step > 8) setShowTasksModal(false);
  }, [step]);

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [step]);

  const updateData = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  // Pasting several rows (for example a table column) into a list field makes one item per row.
  const handleListPaste = (e, field, index) => {
    const text = e.clipboardData?.getData('text') || '';
    if (!/[\r\n]/.test(text.trim())) return; // a single line pastes as usual
    const rows = parsePastedRows(text);
    if (rows.length === 0) return;
    e.preventDefault();
    const input = e.target;
    const current = data[field][index] || '';
    const start = input.selectionStart ?? current.length;
    const end = input.selectionEnd ?? current.length;
    const next = [...data[field]];
    const inserted = []; // final positions of newly added slots (ascending)
    next[index] = `${current.slice(0, start)}${rows[0]}${current.slice(end)}`.trim();
    rows.slice(1).forEach((row, k) => {
      const target = index + 1 + k;
      if (target < next.length && !next[target].trim()) next[target] = row; // reuse empty slots
      else { next.splice(target, 0, row); inserted.push(target); }
    });
    setData((prev) => {
      const update = { ...prev, [field]: next };
      if (field === 'tasks') {
        // keep "human only" picks attached to the same tasks when rows are inserted above them
        update.essentialTaskIndices = prev.essentialTaskIndices.map((i) => {
          let pos = i;
          inserted.forEach((t) => { if (t <= pos) pos += 1; });
          return pos;
        });
      }
      return update;
    });
  };
  const handleOutcomePaste = (e, index) => handleListPaste(e, 'learningOutcomes', index);
  const handleTaskPaste = (e, index) => handleListPaste(e, 'tasks', index);

  const handleOutcomeChange = (index, value) => {
    const newOutcomes = [...data.learningOutcomes];
    newOutcomes[index] = value;
    setData(prev => ({ ...prev, learningOutcomes: newOutcomes }));
  };

  const handleTaskChange = (index, value) => {
    const newTasks = [...data.tasks];
    newTasks[index] = value;
    setData(prev => ({ ...prev, tasks: newTasks }));
  };

  const handleRedesignedTaskChange = (index, value) => {
    const newTasks = [...data.redesignedTasks];
    newTasks[index] = { ...newTasks[index], task: value };
    setData(prev => ({ ...prev, redesignedTasks: newTasks }));
  };

  const setRedesignedTaskUsage = (index, usage) => {
    const newTasks = [...data.redesignedTasks];
    newTasks[index] = { ...newTasks[index], usage };
    setData(prev => ({ ...prev, redesignedTasks: newTasks }));
  };

  const addRedesignedTask = () => {
    setData(prev => ({
      ...prev,
      redesignedTasks: [...prev.redesignedTasks, { task: '', usage: 'AI Expected' }]
    }));
  };

  const removeRedesignedTask = (index) => {
    setData(prev => {
      if (prev.redesignedTasks.length <= 1) return prev;
      return {
        ...prev,
        redesignedTasks: prev.redesignedTasks.filter((_, i) => i !== index)
      };
    });
  };

  const toggleEssential = (index) => {
    setData(prev => {
      const isEssential = prev.essentialTaskIndices.includes(index);
      return {
        ...prev,
        essentialTaskIndices: isEssential 
          ? prev.essentialTaskIndices.filter(i => i !== index)
          : [...prev.essentialTaskIndices, index]
      };
    });
  };

  const nextStep = () => {
    if (step >= 9) return;
    if (!isBasicEd && data.assessmentType === 'AI-Free' && step === 7) {
      setStep(9);
      return;
    }
    setStep(prev => prev + 1);
  };
  
  const prevStep = () => {
    if (step <= 1) return;
    if (!isBasicEd && data.assessmentType === 'AI-Free' && step === 9) {
      setStep(7);
      return;
    }
    setStep(prev => prev - 1);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
          if (step < 9 && step !== 5 && step !== 6 && step !== 7 && step !== 8) {
            e.preventDefault();
            nextStep();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step, data]);

  // The higher ed AI-Free workflow does not use Step 8 (the basic ed one uses it for Pre-AI skills).
  useEffect(() => {
    if (!isBasicEd && data.assessmentType === 'AI-Free' && step === 8) {
      setStep(9);
    }
  }, [data.assessmentType, step, isBasicEd]);

  const captureBlueprintCanvas = async () => {
    if (!blueprintRef.current) return null;

    // Bundled with the app (loaded on demand) so saving works on networks that block CDNs.
    const { default: html2canvas } = await import('html2canvas');
    return html2canvas(blueprintRef.current, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff"
    });
  };

  const safeFileName = (ext) => {
    const base = String(data.subject || 'Assessment')
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[. ]+$/g, '')
      .slice(0, 60) || 'Assessment';
    return `${base}-AI Responsive Blueprint.${ext}`;
  };

  const saveCanvasAsPng = (canvas) => {
    const triggerDownload = (url, revoke) => {
      const link = document.createElement('a');
      link.download = safeFileName('png');
      link.href = url;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revoke) setTimeout(() => URL.revokeObjectURL(url), 10000);
    };
    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (blob) triggerDownload(URL.createObjectURL(blob), true);
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'), false);
    }
  };

  const downloadImage = async () => {
    const canvas = await captureBlueprintCanvas();
    if (!canvas) return;

    saveCanvasAsPng(canvas);
  };

  const downloadPdf = async () => {
    const canvas = await captureBlueprintCanvas();
    if (!canvas) return;

    const { jsPDF } = await import('jspdf');
    const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait';
    const pdf = new jsPDF({
      orientation,
      unit: 'px',
      format: [canvas.width, canvas.height]
    });

    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, canvas.width, canvas.height, undefined, 'FAST');
    pdf.save(safeFileName('pdf'));
  };

  const getThemeColor = () => {
    if (data.assessmentType === 'AI-Free') return { border: 'border-rose-500', bg: 'bg-rose-50', text: 'text-rose-700', banner: 'bg-rose-600', accent: 'rose' };
    if (data.assessmentType === 'AI-Assisted') return { border: 'border-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', banner: 'bg-amber-600', accent: 'amber' };
    if (data.assessmentType === 'AI-Integrated') return { border: 'border-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', banner: 'bg-emerald-600', accent: 'emerald' };
    return { border: 'border-indigo-500', bg: 'bg-indigo-50', text: 'text-indigo-700', banner: 'bg-indigo-600', accent: 'indigo' };
  };

  const endWithPeriod = (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return trimmed;
    return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  };

  const formatListWithAnd = (items) => {
    if (items.length === 0) return "";
    if (items.length === 1) return items[0];
    const lastItem = items[items.length - 1];
    const otherItems = items.slice(0, items.length - 1);
    return `${otherItems.join(", ")} and ${lastItem}`;
  };

  const toggleAiLiteracySkill = (skillId) => {
    setData((prev) => {
      const isSelected = prev.aiLiteracySkills.includes(skillId);
      return {
        ...prev,
        aiLiteracySkills: isSelected
          ? prev.aiLiteracySkills.filter((id) => id !== skillId)
          : [...prev.aiLiteracySkills, skillId]
      };
    });
  };

  const togglePreAiLiteracySkill = (skillId) => {
    setData((prev) => {
      const isSelected = prev.preAiLiteracySkills.includes(skillId);
      return {
        ...prev,
        preAiLiteracySkills: isSelected
          ? prev.preAiLiteracySkills.filter((id) => id !== skillId)
          : [...prev.preAiLiteracySkills, skillId]
      };
    });
  };

  const renderStepContent = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 1</label>
              <h3 className="text-2xl font-bold text-gray-900">Course/Subject Area Identification</h3>
              <p className="text-sm text-gray-500">Enter the name of the course/subject area for this redesign.</p>
            </div>
            <input 
              autoFocus
              className="w-full p-4 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
              placeholder="e.g., Cost Accounting"
              value={data.courseName}
              onChange={(e) => updateData('courseName', e.target.value)}
            />
            {isBasicEd && (
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Grade Level</label>
                <select
                  className="w-full p-4 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all text-sm"
                  value={data.gradeLevel}
                  onChange={(e) => updateData('gradeLevel', e.target.value)}
                >
                  <option value="">Select grade level...</option>
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 2</label>
              <h3 className="text-2xl font-bold text-gray-900">Assessment Title</h3>
              <p className="text-sm text-gray-500">What is the performance-based assessment?</p>
            </div>
            <input 
              autoFocus
              className="w-full p-4 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
              placeholder="e.g., Cost Analysis Report"
              value={data.subject}
              onChange={(e) => updateData('subject', e.target.value)}
            />
          </div>
        );
      case 3:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 3</label>
              <h3 className="text-2xl font-bold text-gray-900">Learning Outcomes</h3>
              <p className="text-sm text-gray-500">List the specific CLOs/Learning Outcomes this assessment provides evidence for.</p>
              <p className="text-xs text-gray-400 italic">Tip: you can paste a list or a table column here. Each row becomes its own outcome.</p>
            </div>
            <div className="space-y-3">
              {data.learningOutcomes.map((outcome, index) => (
                <div key={index} className="flex gap-2 group">
                  <input 
                    className="flex-1 min-w-0 p-4 bg-white border border-gray-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder={`Outcome ${index + 1}...`}
                    value={outcome}
                    onChange={(e) => handleOutcomeChange(index, e.target.value)}
                    onPaste={(e) => handleOutcomePaste(e, index)}
                  />
                  {data.learningOutcomes.length > 1 && (
                    <button onClick={() => updateData('learningOutcomes', data.learningOutcomes.filter((_, i) => i !== index))} className="p-2 text-gray-300 hover:text-rose-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={() => updateData('learningOutcomes', [...data.learningOutcomes, ''])} className="text-sm font-bold text-indigo-600 flex items-center gap-1 hover:text-indigo-800 transition-colors">
                <Plus className="w-3 h-3" /> Add Outcome
              </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 4</label>
              <h3 className="text-2xl font-bold text-gray-900">Task Breakdown</h3>
              <p className="text-sm text-gray-500">Identify the sub-set tasks a student performs to complete the assessment.</p>
              <p className="text-xs text-gray-400 italic">ex. Reflection Essay — 1. Brainstorm an idea based on questions, 2. Create an outline, 3. Write a draft, 4. Submit the draft, 5. Review feedback, 6. Rewrite.</p>
              <p className="text-xs text-gray-400 italic">Tip: you can paste a list or a table column here. Each row becomes its own task.</p>
            </div>
            <div className="space-y-3">
              {data.tasks.map((task, index) => (
                <div key={index} className="flex gap-2 group">
                  <input 
                    className="flex-1 min-w-0 p-4 bg-white border border-gray-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100"
                    placeholder={`Task ${index + 1}...`}
                    value={task}
                    onChange={(e) => handleTaskChange(index, e.target.value)}
                    onPaste={(e) => handleTaskPaste(e, index)}
                  />
                  {data.tasks.length > 1 && (
                    <button onClick={() => updateData('tasks', data.tasks.filter((_, i) => i !== index))} className="p-2 text-gray-300 hover:text-rose-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => updateData('tasks', [...data.tasks, ''])}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </div>
          </div>
        );
      case 5:
        const stepFiveTasks = data.tasks.filter((task) => task.trim());

        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 5: Strategic Choice</label>
              <h3 className="text-2xl font-bold text-gray-900">Categorize the Assessment</h3>
            </div>

            <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5">
              <p className="text-xs font-black uppercase tracking-widest text-indigo-600 mb-3">Tasks To Evaluate</p>
              <div className="space-y-2">
                {stepFiveTasks.length > 0 ? (
                  stepFiveTasks.map((task, index) => (
                    <div key={`${task}-${index}`} className="flex gap-2 text-sm font-medium text-gray-700 bg-white border border-indigo-100/70 rounded-xl px-3 py-2">
                      <span className="text-indigo-500 font-black">{index + 1}.</span>
                      <span className="break-words">{task}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic">No tasks yet. Add tasks in Step 4 to guide your category decision.</p>
                )}
              </div>
            </div>

            {isBasicEd && K3_GRADE_LEVELS.includes(data.gradeLevel) && (
              <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-sm text-rose-800">
                <strong>Note:</strong> Based on DepEd guidance, assessments for {data.gradeLevel} ought to be AI-Free.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { 
                  id: 'AI-Free', icon: <ShieldAlert className="w-6 h-6" />, title: 'AI-Free', guide: "Do students apply the intended outcomes in all these tasks?",
                  detail: "If yes, all tasks will need to be performed by students unaided by AI.",
                  color: 'border-rose-200 hover:border-rose-400 bg-rose-50/50', activeColor: 'border-rose-600 bg-rose-600 text-white'
                },
                { 
                  id: 'AI-Assisted', icon: <Zap className="w-6 h-6" />, title: 'AI-Assisted', guide: "Do students apply the intended outcomes in some tasks but not all?",
                  detail: "Look for tasks that lead to the product but where students don't directly apply the learning outcomes — these \"adjacent tasks\" are where AI use can be permitted.",
                  color: 'border-amber-200 hover:border-amber-400 bg-amber-50/50', activeColor: 'border-amber-600 bg-amber-600 text-white'
                },
                { 
                  id: 'AI-Integrated', icon: <BrainCircuit className="w-6 h-6" />, title: 'AI-Integrated', guide: "Is AI already integrated in the professional field or authentic situations where the learning outcomes are applied?",
                  detail: "In real, non-academic situations, is AI already part of how these tasks get done — has it changed the way professionals perform them?",
                  color: 'border-emerald-200 hover:border-emerald-400 bg-emerald-50/50', activeColor: 'border-emerald-600 bg-emerald-600 text-white'
                }
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => updateData('assessmentType', p.id)}
                  className={`p-6 rounded-3xl border-2 text-left transition-all flex flex-col h-full ${data.assessmentType === p.id ? p.activeColor : p.color}`}
                >
                  <div className="mb-4">{p.icon}</div>
                  <h4 className="font-bold text-base mb-2">{p.title}</h4>
                  <p className="text-sm leading-relaxed font-medium opacity-90">{p.guide}</p>
                  <p className="text-xs leading-relaxed mt-2 opacity-75">{p.detail}</p>
                </button>
              ))}
            </div>
          </div>
        );
      case 6:
        if (data.assessmentType === 'AI-Free') {
          return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-2">
                <label className="text-xs font-bold text-rose-600 uppercase tracking-widest">Step 6: AI-Free Confirmation</label>
                <h3 className="text-2xl font-bold text-gray-900">Integrity & Performance</h3>
                <div className="p-6 bg-rose-50 border border-rose-100 rounded-2xl">
                  <p className="text-sm text-rose-900 leading-relaxed font-medium">
                    Since this is an <strong>AI-Free assessment</strong>, students are prohibited from using AI in all tasks. 
                    Please select the primary strategy to ensure that they perform them personally.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'Proctoring', title: 'Supervised Work', desc: 'Students perform the assessment on-site with direct supervision.' },
                  { id: 'Validation (Oral/Viva)', title: 'Present/Defend the Work', desc: 'Students defend their work to verify authorship.' },
                  { id: 'Documentation', title: 'Document the Process', desc: 'Students submit documentary evidence of their work process.' }
                ].map(strategy => (
                  <button 
                    key={strategy.id}
                    onClick={() => updateData('humanCompetencyStrategy', strategy.id)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all flex flex-col gap-1 ${data.humanCompetencyStrategy === strategy.id ? 'border-rose-600 bg-rose-50 shadow-md shadow-rose-100' : 'border-gray-100 bg-white hover:border-rose-200'}`}
                  >
                    <span className="text-sm font-bold text-rose-800">{strategy.title}</span>
                    <span className="text-sm text-rose-600/70">{strategy.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        }
        if (data.assessmentType === 'AI-Integrated') {
          return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Step 6: Integration Path</label>
                <h3 className="text-2xl font-bold text-gray-900">Select Integration Type</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <button
                  onClick={() => updateData('integratedSubtype', 'ObjectOfStudy')}
                  className={`p-6 rounded-3xl border-2 text-left transition-all flex flex-col gap-3 ${data.integratedSubtype === 'ObjectOfStudy' ? 'border-emerald-600 bg-emerald-50 shadow-md shadow-emerald-100' : 'border-gray-100 bg-white hover:border-emerald-200'}`}
                >
                  <Search className={`w-6 h-6 ${data.integratedSubtype === 'ObjectOfStudy' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <div>
                    <h4 className="font-bold text-gray-900">AI as Object of Study</h4>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">AI use is prevalent in the field; CLOs/Learning Outcomes require students to analyze and evaluate AI's role.</p>
                  </div>
                </button>
                <button
                  onClick={() => updateData('integratedSubtype', 'Collaborator')}
                  className={`p-6 rounded-3xl border-2 text-left transition-all flex flex-col gap-3 ${data.integratedSubtype === 'Collaborator' ? 'border-emerald-600 bg-emerald-50 shadow-md shadow-emerald-100' : 'border-gray-100 bg-white hover:border-emerald-200'}`}
                >
                  <Users className={`w-6 h-6 ${data.integratedSubtype === 'Collaborator' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  <div>
                    <h4 className="font-bold text-gray-900">AI as Collaborator</h4>
                    <p className="text-sm text-gray-500 mt-2 leading-relaxed">AI is woven into the professional workflow of performing job-critical tasks.</p>
                  </div>
                </button>
              </div>
              {data.integratedSubtype && (
                <div className="mt-6 space-y-2 animate-in slide-in-from-top-4">
                  <p className="text-sm font-bold text-gray-700">Specific focus of this integration:</p>
                  <textarea 
                    className="w-full h-32 p-4 border rounded-2xl outline-none focus:ring-2 focus:ring-emerald-100 text-sm"
                    placeholder={data.integratedSubtype === 'ObjectOfStudy' ? "Evaluating AI's role in the field..." : "Co-creating outputs with AI..."}
                    value={data.integrationFocus}
                    onChange={(e) => updateData('integrationFocus', e.target.value)}
                  />
                </div>
              )}
            </div>
          );
        }
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-xs font-bold text-amber-600 uppercase tracking-widest">Step 6: Task Alignment</label>
              <h3 className="text-2xl font-bold text-gray-900">Select Core Human Tasks</h3>
              <p className="text-sm text-gray-500">Select the tasks where students <strong>must</strong> apply the CLOs/Learning Outcomes without AI assistance.</p>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 text-sm text-indigo-900 leading-relaxed">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-indigo-500" />
              <p>
                <strong>Pedagogical note:</strong> Consider which of the tasks bear desirable difficulties that lead to the identified learning outcomes, and tasks which are adjacent - necessary steps towards the product but are not evidence of learning the outcomes.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {data.tasks.map((task, index) => task.trim() && (
                <button
                  key={index}
                  onClick={() => toggleEssential(index)}
                  className={`p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between ${data.essentialTaskIndices.includes(index) ? 'border-amber-600 bg-amber-50 shadow-sm shadow-amber-100' : 'border-gray-100 bg-white hover:border-amber-200'}`}
                >
                  <span className="text-sm font-bold">{task}</span>
                  {data.essentialTaskIndices.includes(index) && (
                    <span className="flex items-center gap-2 flex-shrink-0 ml-3">
                      <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Human only</span>
                      <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      case 7:
        const isIntegrated = data.assessmentType === 'AI-Integrated';
        const isAssisted = data.assessmentType === 'AI-Assisted';
        const themeStep7 = getThemeColor();
        const integrationTypeLabel = data.integratedSubtype === 'ObjectOfStudy'
          ? 'AI as Object of Study'
          : data.integratedSubtype === 'Collaborator'
            ? 'AI as Collaborator'
            : 'Not selected yet';
        
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="space-y-2">
              <label className={`text-xs font-bold ${themeStep7.text} uppercase tracking-widest`}>Step 7: Safeguards & Usage</label>
              <h3 className="text-2xl font-bold text-gray-900">Integrity & AI Guidelines</h3>
            </div>
            
            <div className="space-y-6">
              {isIntegrated && (
                <div className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Integration Type</p>
                    <p className="text-sm font-bold text-emerald-900">{integrationTypeLabel}</p>
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Specific Focus of This Integration</p>
                    <p className="text-sm text-emerald-900 whitespace-pre-wrap break-words">
                      {data.integrationFocus?.trim() || 'No specific focus entered yet.'}
                    </p>
                  </div>
                </div>
              )}

              {isIntegrated && (
                <div className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-100 space-y-4">
                  <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Redesigned Assessment Tasks</p>
                  <div className="space-y-3">
                    {data.redesignedTasks.map((item, index) => (
                      <div key={index} className="rounded-xl border border-emerald-100 bg-white p-3 space-y-3">
                        <div className="flex gap-2 items-start">
                          <input
                            className="flex-1 min-w-0 p-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-100 text-sm"
                            placeholder={`Redesigned task ${index + 1}...`}
                            value={item.task}
                            onChange={(e) => handleRedesignedTaskChange(index, e.target.value)}
                          />
                          <button
                            type="button"
                            onClick={() => removeRedesignedTask(index)}
                            disabled={data.redesignedTasks.length <= 1}
                            className={`p-2 rounded-lg transition-colors ${data.redesignedTasks.length <= 1 ? 'text-gray-200 cursor-not-allowed' : 'text-gray-300 hover:text-rose-500'}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setRedesignedTaskUsage(index, 'Human Only')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border inline-flex items-center gap-1 transition-colors ${item.usage === 'Human Only' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-white text-gray-500 border-gray-200 hover:border-amber-200'}`}
                          >
                            <Lock className="w-3 h-3" /> Human Only
                          </button>
                          <button
                            type="button"
                            onClick={() => setRedesignedTaskUsage(index, 'AI Expected')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border inline-flex items-center gap-1 transition-colors ${item.usage === 'AI Expected' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-200'}`}
                          >
                            <Zap className="w-3 h-3" /> AI Expected
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addRedesignedTask}
                      className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-900 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Add redesigned task
                    </button>
                  </div>
                </div>
              )}

              {/* Task Summary Reference */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Original Tasks</p>
                <div className="grid gap-2">
                    {data.tasks.filter(t => t.trim()).map((t, i) => {
                    const assessmentType = (data.assessmentType || '').trim().toLowerCase();
                    const isAiFree = assessmentType === 'ai-free';
                    const isCore = isAiFree || (isAssisted ? data.essentialTaskIndices.includes(i) : false);
                        const isIntegratedMode = data.assessmentType === 'AI-Integrated';
                        return (
                            <div key={i} className="flex items-start gap-2 text-sm font-bold py-1 border-b border-gray-100 last:border-0">
                                {isIntegratedMode ? (
                              <div className="flex items-center gap-2 text-amber-600 flex-shrink-0 whitespace-nowrap">
                                <Lock className="w-3 h-3" />
                                <span>[Human Only]</span>
                                    </div>
                                ) : isCore ? (
                                    <div className="flex items-center gap-2 text-amber-600 flex-shrink-0 whitespace-nowrap">
                                        <Lock className="w-3 h-3" />
                                    <span>[Human Only]</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-emerald-500 flex-shrink-0 whitespace-nowrap">
                                        <Unlock className="w-3 h-3" />
                                        <span>[AI Permitted]</span>
                                    </div>
                                )}
                                <span className="text-gray-700 min-w-0 break-words">{t}</span>
                            </div>
                        )
                    })}
                </div>
              </div>

              {isIntegrated && (
                <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-sm font-bold text-emerald-800 mb-2">How will you ensure critical engagement with AI? Any additional requirements?</p>
                  <textarea 
                    className="w-full h-24 p-3 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-100"
                    placeholder="e.g., Prompt logs, version history, or a breakdown of AI contributions..."
                    value={data.submissionRequirements}
                    onChange={(e) => updateData('submissionRequirements', e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-4">
                <p className="text-sm font-bold text-gray-700">Select verification strategy for human only tasks:</p>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: 'Proctoring', title: 'Supervised Work', desc: 'Students perform the assessment on-site with direct supervision.' },
                    { id: 'Validation (Oral/Viva)', title: 'Present/Defend the Work', desc: 'Students defend their work to verify authorship.' },
                    { id: 'Documentation', title: 'Document the Process', desc: 'Students submit documentary evidence of their work process.' }
                  ].map(strategy => (
                    <button 
                      key={strategy.id}
                      onClick={() => updateData('humanCompetencyStrategy', strategy.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all flex flex-col gap-1 ${data.humanCompetencyStrategy === strategy.id ? `border-${themeStep7.accent}-600 bg-${themeStep7.accent}-50 shadow-sm` : 'border-gray-100 bg-white hover:border-gray-200'}`}
                    >
                      <span className={`text-sm font-bold ${data.humanCompetencyStrategy === strategy.id ? `text-${themeStep7.accent}-700` : 'text-gray-700'}`}>{strategy.title}</span>
                      <span className="text-sm text-gray-500">{strategy.desc}</span>
                    </button>
                  ))}
                </div>

                <p className="text-sm font-bold text-gray-700 mt-2">Integrity Implementation Details:</p>
                <textarea 
                  className={`w-full h-24 p-3 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-${themeStep7.accent}-100`}
                  placeholder="Describe exactly how this verification will be managed (e.g., 'A 5-minute viva will be conducted for each group to discuss their prompt strategy')..."
                  value={data.integrityProvisions}
                  onChange={(e) => updateData('integrityProvisions', e.target.value)}
                />
              </div>

            </div>
          </div>
        );
      case 8:
        if (data.assessmentType === 'AI-Free' && isBasicEd) {
          return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
              <div className="space-y-2">
                <label className="text-xs font-bold text-rose-600 uppercase tracking-widest">Step 8: Pre-AI Skills</label>
                <h3 className="text-2xl font-bold text-gray-900">Are there Pre-AI skills that might be developed in this assessment?</h3>
                <p className="text-sm text-gray-500">Pre-AI skills are foundational human competencies (e.g., critical thinking, reasoning) that can transfer into AI literacy skills.</p>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => updateData('preAiSkillsDeveloped', 'yes')}
                  className={`flex-1 p-5 rounded-2xl border-2 text-center font-bold transition-all ${data.preAiSkillsDeveloped === 'yes' ? 'border-rose-600 bg-rose-50 text-rose-700 shadow-md shadow-rose-100' : 'border-gray-100 bg-white text-gray-500 hover:border-rose-200'}`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => updateData('preAiSkillsDeveloped', 'no')}
                  className={`flex-1 p-5 rounded-2xl border-2 text-center font-bold transition-all ${data.preAiSkillsDeveloped === 'no' ? 'border-rose-600 bg-rose-50 text-rose-700 shadow-md shadow-rose-100' : 'border-gray-100 bg-white text-gray-500 hover:border-rose-200'}`}
                >
                  No
                </button>
              </div>

              {data.preAiSkillsDeveloped === 'yes' && (
                <div className="space-y-6 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="space-y-2">
                    <p className="text-sm font-bold text-gray-700">Explain what pre-AI skills are developed and how</p>
                    <textarea
                      className="w-full h-28 p-3 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-rose-100"
                      placeholder="ex. In this assessment, learners are asked to give several ways to answer the same problem — this builds critical thinking that can lead to the AI literacy skill of AI output evaluation."
                      value={data.preAiSkillsExplanation}
                      onChange={(e) => updateData('preAiSkillsExplanation', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <p className="text-sm font-bold text-gray-700">Which AI literacy skills do these help develop?</p>
                    <p className="text-sm text-gray-500">Check all that apply.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {AI_LITERACY_SKILLS.map((skill) => {
                      const isSelected = data.preAiLiteracySkills.includes(skill.id);
                      return (
                        <label
                          key={skill.id}
                          className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all ${isSelected ? 'border-rose-400 bg-rose-50' : 'border-gray-200 bg-white hover:border-rose-200'}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => togglePreAiLiteracySkill(skill.id)}
                            className="mt-1 h-4 w-4 rounded border-gray-300 text-rose-600 focus:ring-rose-400"
                          />
                          <span className="space-y-1">
                            <span className="block text-sm font-bold text-gray-900">{skill.title}</span>
                            <span className="block text-sm text-gray-600 leading-relaxed">{skill.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }

        const requiresAiLiteracy = ['AI-Assisted', 'AI-Integrated'].includes(data.assessmentType);

        if (!requiresAiLiteracy) {
          return null;
        }

        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <div className="space-y-2">
              <label className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Step 8: AI Literacy Skills</label>
              <h3 className="text-2xl font-bold text-gray-900">Check Relevant DEC AI Literacy Skills</h3>
              <p className="text-sm text-gray-500">Check all AI literacy skills assessed in this AI-Assisted or AI-Integrated assessment.</p>
            </div>

            {(() => {
              const isIntegrated = data.assessmentType === 'AI-Integrated';
              const redesigned = (data.redesignedTasks || []).filter((item) => item.task.trim());
              const originalTasks = data.tasks.map((task, index) => ({ task, index })).filter((item) => item.task.trim());
              // AI-Integrated redesigns the tasks in step 7, so show those; otherwise show the original tasks.
              const rows = isIntegrated && redesigned.length > 0
                ? redesigned.map((item) => ({ label: item.task, human: item.usage === 'Human Only', tag: item.usage }))
                : originalTasks.map(({ task, index }) => {
                    const human = data.essentialTaskIndices.includes(index);
                    return { label: task, human, tag: isIntegrated ? null : (human ? 'Human only' : 'AI permitted') };
                  });
              return (
                <div className="p-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 space-y-3">
                  <p className="text-xs font-black uppercase tracking-widest text-indigo-700">Your tasks</p>
                  {rows.length > 0 ? (
                    <ol className="space-y-2">
                      {rows.map((row, i) => (
                        <li key={i} className="flex items-start justify-between gap-2 text-sm font-semibold text-gray-700 bg-white p-2.5 rounded-lg border border-gray-100">
                          <span className="flex gap-2 min-w-0">
                            <span className="text-indigo-500 font-black">{i + 1}.</span>
                            <span className="min-w-0 break-words leading-relaxed">{row.label}</span>
                          </span>
                          {row.tag && (
                            <span className={`px-2 py-0.5 text-xs font-black uppercase rounded flex-shrink-0 ${row.human ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>{row.tag}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm italic text-gray-400">No tasks added yet.</p>
                  )}
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-3">
              {AI_LITERACY_SKILLS.map((skill) => {
                const isSelected = data.aiLiteracySkills.includes(skill.id);
                return (
                  <label
                    key={skill.id}
                    className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all ${isSelected ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-indigo-200'}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleAiLiteracySkill(skill.id)}
                      className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-400"
                    />
                    <span className="space-y-1">
                      <span className="block text-sm font-bold text-gray-900">{skill.title}</span>
                      <span className="block text-sm text-gray-600 leading-relaxed">{skill.description}</span>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="space-y-2 pt-4 border-t border-gray-100">
              <p className="text-sm font-bold text-gray-700">Strategy for Critical Engagement</p>
              <p className="text-sm text-gray-500">Describe how AI literacy skills will be practiced in the tasks where AI is permitted or is to be used.</p>
              <textarea
                className="w-full h-24 p-3 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-100"
                placeholder="How will students demonstrate critical engagement while practicing the selected AI literacy skills?"
                value={data.criticalEngagement}
                onChange={(e) => updateData('criticalEngagement', e.target.value)}
              />
            </div>
          </div>
        );
      case 9:
        const theme = getThemeColor();
        const outcomesList = data.learningOutcomes.filter(o => o.trim()).join("; ");
        const essentialTasks = data.essentialTaskIndices.map(i => data.tasks[i]);
        const auxiliaryTasks = data.tasks.filter((_, i) => !data.essentialTaskIndices.includes(i) && _.trim());
        const redesignedTasksForBlueprint = (data.redesignedTasks || []).filter((item) => item.task.trim());
        const selectedPreAiLiteracySkills = AI_LITERACY_SKILLS.filter((skill) => data.preAiLiteracySkills.includes(skill.id));
        const selectedAiLiteracySkills = AI_LITERACY_SKILLS.filter((skill) => data.aiLiteracySkills.includes(skill.id));
        
        const getPolicyText = () => {
          if (data.assessmentType === 'AI-Free') {
            return `This is an AI-FREE ASSESSMENT. The use of AI is prohibited. It is critical that you are able to do this unaided by AI, since this provides evidence of the following Course Learning Outcomes: ${outcomesList || '[CLOs]'}.\n\nTo ensure your personal performance: ${endWithPeriod(data.integrityProvisions || '[Implementation details]')}`;
          }
          if (data.assessmentType === 'AI-Assisted') {
            const tasksString = formatListWithAnd(auxiliaryTasks);
            const coreTasksNames = formatListWithAnd(essentialTasks);
            return `This is an AI-ASSISTED ASSESSMENT. You are allowed to use AI for the following tasks: ${tasksString || '[tasks]'}. However, the use of AI is strictly prohibited for the following core tasks: ${coreTasksNames || '[tasks]'}.\n\nYour independent performance of these core tasks will be verified as follows: ${endWithPeriod(data.integrityProvisions || '[Implementation details]')}${data.criticalEngagement ? `\n\nYou are also expected to demonstrate critical engagement with AI outputs through the following: ${data.criticalEngagement}` : ''}`;
          }
          return `This is an AI-INTEGRATED ASSESSMENT. AI use is expected. To demonstrate Course Learning Outcomes, you must provide the following accountability evidence: ${endWithPeriod(data.submissionRequirements || '[Accountability evidence]')}\n\nTo ensure critical engagement with AI: ${endWithPeriod(data.integrityProvisions || '[Implementation details]')}${data.criticalEngagement ? `\n\nYou are also expected to demonstrate critical engagement with AI outputs through the following: ${data.criticalEngagement}` : ''}`;
        };

        return (
          <div className="space-y-8 animate-in zoom-in-95 duration-500 pb-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">Final Blueprint</h3>
            </div>

            <div ref={blueprintRef} className={`bg-white border-2 ${theme.border} rounded-[2rem] overflow-hidden shadow-2xl`}>
              <div className={`${theme.banner} p-6 text-white m-0`}>
                <div className="flex justify-between items-start">
                  <div className="max-w-[70%]">
                    <p className="text-xs font-black uppercase tracking-widest opacity-80">Design Artifact</p>
                    <h4 className="text-xl font-bold leading-tight mt-1">AI-Responsive Blueprint</h4>
                    <p className="text-sm font-bold opacity-90 mt-1">{data.courseName || 'Course/Subject Area'}{isBasicEd && data.gradeLevel ? ` (${data.gradeLevel})` : ''}: {data.subject || 'Assessment'}</p>
                  </div>
                  <div className="bg-white/20 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest border border-white/30 text-center">
                    {data.assessmentType}
                  </div>
                </div>
              </div>
              
              <div className="p-8 space-y-6 bg-white">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className={`p-5 rounded-2xl border-2 ${theme.border} bg-white`}>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Target Outcomes</p>
                    <ul className="space-y-2">
                      {data.learningOutcomes.filter(o => o.trim()).map((o, i) => (
                        <li key={i} className="text-sm font-semibold text-gray-700 leading-relaxed flex gap-2">
                            <CheckCircle2 className={`w-3 h-3 mt-0.5 flex-shrink-0 ${theme.text}`} />
                            {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`p-5 rounded-2xl border-2 ${theme.border} bg-white`}>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Task Breakdown</p>
                    <ul className="space-y-2">
                      {data.assessmentType === 'AI-Integrated'
                        ? redesignedTasksForBlueprint.map((item, i) => (
                            <li key={i} className="flex items-start justify-between text-sm font-semibold text-gray-700 bg-gray-50/50 p-2 rounded-lg border border-gray-100 gap-2">
                              <span className="flex-1 min-w-0 whitespace-normal break-words leading-relaxed">{item.task}</span>
                              <div className="flex-shrink-0 pt-0.5">
                                <span className={`px-2 py-0.5 text-xs font-black uppercase rounded ${item.usage === 'Human Only' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                                  {item.usage}
                                </span>
                              </div>
                            </li>
                          ))
                        : data.tasks.filter(t => t.trim()).map((t, i) => {
                            const assessmentType = (data.assessmentType || '').trim().toLowerCase();
                            const isEssential = assessmentType === 'ai-free' || data.essentialTaskIndices.includes(i);
                            return (
                              <li key={i} className="flex items-start justify-between text-sm font-semibold text-gray-700 bg-gray-50/50 p-2 rounded-lg border border-gray-100 gap-2">
                                <span className="flex-1 min-w-0 whitespace-normal break-words leading-relaxed">{t}</span>
                                <div className="flex-shrink-0 pt-0.5">
                                    {data.assessmentType === 'AI-Assisted' && (
                                    <span className={`px-2 py-0.5 text-xs font-black uppercase rounded ${isEssential ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                                        {isEssential ? 'Human' : 'AI-Permitted'}
                                    </span>
                                    )}
                                    {data.assessmentType === 'AI-Free' && (
                                    <span className="px-2 py-0.5 text-xs font-black uppercase rounded bg-rose-100 text-rose-700 border border-rose-200">
                                      Human Only
                                    </span>
                                    )}
                                </div>
                              </li>
                            );
                          })}
                    </ul>
                  </div>
                </div>

                <div className={`p-6 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200`}>
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <p className="text-xs font-black uppercase tracking-widest text-indigo-600">Syllabus Statement Preview (Student-Facing)</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-gray-200 text-sm text-gray-700 leading-relaxed font-medium whitespace-pre-wrap">
                    {getPolicyText()}
                  </div>
                </div>

                {['AI-Assisted', 'AI-Integrated'].includes(data.assessmentType) && (
                  <div className={`p-5 rounded-2xl border-2 ${theme.border} bg-white`}>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">DEC AI Literacy Skills Assessed</p>
                    {selectedAiLiteracySkills.length > 0 ? (
                      <ul className="space-y-2">
                        {selectedAiLiteracySkills.map((skill) => (
                          <li key={skill.id} className="text-sm text-gray-700 leading-relaxed flex gap-2">
                            <CheckCircle2 className={`w-3 h-3 mt-1 flex-shrink-0 ${theme.text}`} />
                            <span>
                              <span className="font-semibold">{skill.title}:</span> {skill.description}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No AI literacy skills selected.</p>
                    )}
                  </div>
                )}

                {data.assessmentType === 'AI-Free' && isBasicEd && (
                  <div className={`p-5 rounded-2xl border-2 ${theme.border} bg-white`}>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Pre-AI Skills Developed</p>
                    {data.preAiSkillsDeveloped === 'yes' ? (
                      <div className="space-y-4">
                        {selectedPreAiLiteracySkills.length > 0 ? (
                          <ul className="space-y-2">
                            {selectedPreAiLiteracySkills.map((skill) => (
                              <li key={skill.id} className="text-sm text-gray-700 leading-relaxed flex gap-2">
                                <CheckCircle2 className={`w-3 h-3 mt-1 flex-shrink-0 ${theme.text}`} />
                                <span>
                                  <span className="font-semibold">{skill.title}:</span> {skill.description}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-500 italic">No AI literacy skills selected.</p>
                        )}
                        {data.preAiSkillsExplanation?.trim() && (
                          <div>
                            <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Explanation</p>
                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{data.preAiSkillsExplanation}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No pre-AI skills identified for this assessment.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderSidebarContent = () => {
    const filledOriginalTasks = data.tasks.filter((task) => task.trim());
    // AI-Integrated: once the user reaches step 7 the redesigned tasks appear under the originals and fill in as they type.
    const showRedesigned = data.assessmentType === 'AI-Integrated' && step >= 7;
    const filledRedesigned = (data.redesignedTasks || []).filter((item) => item.task.trim());

    return (
    <div className="p-6 flex-1 overflow-y-auto space-y-8 min-w-0 lg:min-w-[320px]">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
        <LayoutDashboard className="w-4 h-4 text-indigo-600" />
        <span className="text-xs font-black uppercase tracking-widest text-gray-400 flex-1">Blueprint Snapshot</span>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Collapse blueprint snapshot"
          title="Collapse"
          className="p-1.5 -mr-1.5 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Course/Subject Area</label>
            <p className="text-sm font-bold text-gray-800 truncate">{data.courseName || '...'}</p>
          </div>
          {isBasicEd && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Grade Level</label>
              <p className="text-sm font-bold text-gray-800 truncate">{data.gradeLevel || '...'}</p>
            </div>
          )}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Assessment</label>
            <p className="text-sm font-bold text-gray-800 truncate">{data.subject || '...'}</p>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <Target className="w-3 h-3 text-indigo-600" />
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">CLOs/Learning Outcomes</label>
          </div>
          <div className="space-y-1">
            {data.learningOutcomes.filter(o => o.trim()).length > 0 ? (
              data.learningOutcomes.filter(o => o.trim()).map((o, i) => (
                <p key={i} className="text-sm font-medium text-gray-600 leading-tight border-l-2 border-indigo-100 pl-2 py-0.5">{o}</p>
              ))
            ) : (
              <p className="text-sm italic text-gray-300">None added yet</p>
            )}
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <ListTodo className="w-3 h-3 text-indigo-600" />
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">{showRedesigned ? 'Original Tasks' : 'Tasks'}</label>
          </div>
          <div className="space-y-1">
            {filledOriginalTasks.length > 0 ? (
              filledOriginalTasks.map((task, i) => (
                <p key={i} className="text-sm font-medium text-gray-600 leading-tight border-l-2 border-indigo-100 pl-2 py-0.5 break-words">
                  {task}
                </p>
              ))
            ) : (
              <p className="text-sm italic text-gray-300">No tasks added yet</p>
            )}
          </div>
        </div>

        {showRedesigned && (
          <div className="space-y-2 pt-4 border-t border-gray-50">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-3 h-3 text-emerald-600" />
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Redesigned Tasks</label>
            </div>
            <div className="space-y-1">
              {filledRedesigned.length > 0 ? (
                filledRedesigned.map((item, i) => {
                  const human = item.usage === 'Human Only';
                  return (
                    <div key={i} className="flex items-start justify-between gap-2 border-l-2 border-emerald-200 pl-2 py-0.5">
                      <p className="text-sm font-medium text-gray-600 leading-tight break-words min-w-0">{item.task}</p>
                      <span className={`px-1.5 py-0.5 text-[10px] font-black uppercase rounded flex-shrink-0 ${human ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>{item.usage}</span>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm italic text-gray-300">Tasks you design in this step will appear here</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
  };

  const isAiFreeWorkflow = data.assessmentType === 'AI-Free';
  // Higher ed AI-Free skips step 8; basic ed AI-Free uses it for Pre-AI skills.
  const skipsStep8 = isAiFreeWorkflow && !isBasicEd;
  const totalSteps = skipsStep8 ? 8 : 9;
  const step6Label = {
    'AI-Free': 'Verification',
    'AI-Assisted': 'Core Tasks',
    'AI-Integrated': 'Integration'
  }[data.assessmentType] || 'Approach';
  const stepMap = [
    { id: 1, label: 'Course' },
    { id: 2, label: 'Title' },
    { id: 3, label: 'Outcomes' },
    { id: 4, label: 'Tasks' },
    { id: 5, label: 'Category' },
    { id: 6, label: step6Label },
    { id: 7, label: 'Safeguards' },
    ...(skipsStep8 ? [] : [{ id: 8, label: isAiFreeWorkflow ? 'Pre-AI Skills' : 'AI Literacy' }]),
    { id: 9, label: 'Blueprint' }
  ];
  // Steps 6+ depend on the category chosen in step 5, and step 7+ on the step 6 choice.
  const step6Complete = !(
    (data.assessmentType === 'AI-Free' && !data.humanCompetencyStrategy) ||
    (data.assessmentType === 'AI-Integrated' && !data.integratedSubtype)
  );
  const canReachStep = (id) => {
    if (id <= 5) return true;
    if (!data.assessmentType) return false;
    if (id === 6) return true;
    return step6Complete;
  };
  const currentMapIndex = Math.max(0, stepMap.findIndex((item) => item.id === step));
  const isFinalInputStep = skipsStep8 ? step === 7 : step === 8;
  const isNextDisabled =
    (step === 5 && !data.assessmentType) ||
    (step === 6 && !data.humanCompetencyStrategy && data.assessmentType === 'AI-Free') ||
    (step === 6 && data.assessmentType === 'AI-Integrated' && !data.integratedSubtype) ||
    (step === 8 && ['AI-Assisted', 'AI-Integrated'].includes(data.assessmentType) && data.aiLiteracySkills.length === 0) ||
    (step === 8 && isBasicEd && data.assessmentType === 'AI-Free' && !data.preAiSkillsDeveloped) ||
    (step === 8 && isBasicEd && data.assessmentType === 'AI-Free' && data.preAiSkillsDeveloped === 'yes' && data.preAiLiteracySkills.length === 0);

  if (!edition) {
    return (
      <div className="min-h-dvh bg-[#FBFBFD] text-[#1D1D1F] font-sans flex flex-col">
        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-3xl space-y-8">
            <div className="text-center space-y-3">
              <img src={`${import.meta.env.BASE_URL}salt-logo.png`} alt="Ateneo SALT Institute" className="w-20 h-20 mx-auto" />
              <p className="uppercase leading-none">
                <span className="block text-3xl sm:text-4xl font-black tracking-tight text-indigo-950">AI Responsive</span>
                <span className="block mt-2 text-xs sm:text-sm font-bold tracking-widest text-indigo-600">Assessment Design Studio</span>
              </p>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">Which level do you teach?</h1>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">Choose the edition that fits your learners. You can switch at any time from the header.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { id: 'basic', icon: <School className="w-6 h-6" />, title: 'Basic Education', bar: 'bg-[#456ba8]', border: 'border-[#456ba8]/30 hover:border-[#456ba8] focus:ring-[#456ba8]/20', text: 'text-[#456ba8]', desc: 'Kindergarten to Grade 12. Includes grade level, DepEd guidance for K–3, and a pre-AI skills step for AI-free assessments.' },
                { id: 'higher', icon: <GraduationCap className="w-6 h-6" />, title: 'Higher Education', bar: 'bg-indigo-600', border: 'border-indigo-600/30 hover:border-indigo-600 focus:ring-indigo-600/20', text: 'text-indigo-600', desc: 'College and university courses. Redesign assessments around course learning outcomes.' }
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseEdition(option.id)}
                  className={`overflow-hidden rounded-3xl border-2 bg-white text-left shadow-sm hover:shadow-md focus:outline-none focus:ring-4 transition-all flex flex-col ${option.border}`}
                >
                  <span className={`px-6 py-2 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 [&_svg]:w-4 [&_svg]:h-4 ${option.bar}`}>
                    {option.icon}
                    {option.title} Mode
                  </span>
                  <span className="p-6 flex flex-col gap-3">
                    <span className={`text-lg font-bold ${option.text}`}>{option.title}</span>
                    <span className="text-sm text-gray-500 leading-relaxed">{option.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </main>
        <footer className="shrink-0 border-t border-gray-100 bg-white px-4 py-2 text-center text-xs text-gray-500">
          Designed by the Ateneo SALT Institute, with the help of Claude Sonnet 5.5. <span className="whitespace-nowrap">Last updated {LAST_UPDATED}.</span>
        </footer>
      </div>
    );
  }

  return (
    <div className="h-dvh bg-[#FBFBFD] text-[#1D1D1F] font-sans flex flex-col">
      <nav className="h-16 border-b border-gray-200 bg-white sticky top-0 z-50 px-3 sm:px-6 flex items-center justify-between w-full shadow-sm gap-3">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 transition-colors flex-shrink-0">
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img src={`${import.meta.env.BASE_URL}salt-logo.png`} alt="Ateneo SALT Institute" className="w-9 h-9 flex-shrink-0" />
            <span className="flex flex-col min-w-0 uppercase leading-none">
              <span className="font-black text-base min-[360px]:text-lg sm:text-2xl tracking-tight text-indigo-950 whitespace-nowrap">AI Responsive</span>
              <span className="mt-0.5 text-[9px] sm:text-xs font-bold tracking-wider text-indigo-600 truncate">Assessment Design Studio</span>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => chooseEdition(isBasicEd ? 'higher' : 'basic')}
          title={`Switch to ${isBasicEd ? 'Higher Ed' : 'Basic Ed'}`}
          aria-label={`Switch to ${isBasicEd ? 'Higher Ed' : 'Basic Ed'}`}
          className="flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition-colors whitespace-nowrap"
        >
          <Repeat className="w-3.5 h-3.5" />
          <span className="hidden min-[360px]:inline"><span className="hidden sm:inline">Switch to </span>{isBasicEd ? 'Higher Ed' : 'Basic Ed'}</span>
        </button>
      </nav>

      <div
        role="status"
        className={`shrink-0 flex items-center justify-center gap-2 px-4 py-1.5 text-white text-[11px] sm:text-xs font-black uppercase tracking-widest ${isBasicEd ? 'bg-[#456ba8]' : 'bg-indigo-600'}`}
      >
        {isBasicEd ? <School className="w-4 h-4 flex-shrink-0" /> : <GraduationCap className="w-4 h-4 flex-shrink-0" />}
        <span>{isBasicEd ? 'Basic Education Mode' : 'Higher Education Mode'}</span>
        <span className="hidden sm:inline font-bold normal-case tracking-normal opacity-80">· {isBasicEd ? 'Kindergarten to Grade 12' : 'College and university'}</span>
      </div>

      <div className="shrink-0 bg-white border-b border-gray-100 px-4 sm:px-6 py-3">
        <p className="sm:hidden text-xs font-bold text-indigo-600 mb-2">
          Step {currentMapIndex + 1} of {stepMap.length} · {stepMap[currentMapIndex].label}
        </p>
        <ol className="flex items-center gap-1 sm:gap-2 max-w-4xl mx-auto" aria-label="Progress">
          {stepMap.map((item, index) => {
            const isCurrent = index === currentMapIndex;
            const isDone = index < currentMapIndex;
            return (
              <li key={item.id} className={`flex items-center gap-1 sm:gap-2 last:flex-none ${isCurrent ? 'flex-1 min-w-fit' : 'flex-1 min-w-0'}`}>
                <button
                  type="button"
                  disabled={isCurrent || !canReachStep(item.id)}
                  onClick={() => setStep(item.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  title={canReachStep(item.id) ? item.label : `${item.label} (complete the earlier steps first)`}
                  className={`flex items-center gap-2 flex-shrink-0 rounded-full ${!isCurrent && canReachStep(item.id) ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className={`w-6 h-6 flex-shrink-0 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${isCurrent ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : isDone ? 'bg-indigo-500 text-white' : canReachStep(item.id) ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100' : 'bg-gray-100 text-gray-400'}`}>
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                  </span>
                  {isCurrent && <span className="hidden sm:block text-xs font-bold whitespace-nowrap text-indigo-700">{item.label}</span>}
                </button>
                {index < stepMap.length - 1 && (
                  <span className={`flex-1 h-0.5 rounded-full min-w-2 ${isDone ? 'bg-indigo-500' : 'bg-gray-100'}`} />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {showPrivacyNote && (
        <div role="note" className="shrink-0 flex items-start gap-3 bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2 text-xs text-amber-900 leading-relaxed">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
          <p className="flex-1">
            <strong>Your data stays on your device.</strong>
            <span className="hidden sm:inline"> Nothing you enter is saved to or sent to our platform, and it is not kept after you leave.</span> <strong>If you refresh or close this page, your entries will be lost</strong><span className="sm:hidden">.</span><span className="hidden sm:inline"> — save your blueprint as an image or PDF before you do.</span><span className="sm:hidden"> Save as image or PDF first.</span>
          </p>
          <button type="button" onClick={() => setShowPrivacyNote(false)} className="font-bold text-amber-700 hover:text-amber-900 whitespace-nowrap">Dismiss</button>
        </div>
      )}

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden fixed top-16 inset-x-0 bottom-0 z-30 bg-black/25"
        />
      )}

      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <aside className={`lg:hidden fixed top-16 bottom-0 left-0 z-40 w-80 max-w-[85vw] bg-white border-r border-gray-100 transition-transform duration-300 ease-in-out flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {renderSidebarContent()}
        </aside>

        <aside className={`hidden lg:flex bg-white border-r border-gray-100 transition-all duration-300 ease-in-out flex-col overflow-hidden ${isSidebarOpen ? 'w-80' : 'w-12'}`}>
          {isSidebarOpen ? renderSidebarContent() : (
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Expand blueprint snapshot"
              title="Expand blueprint snapshot"
              className="flex-1 flex flex-col items-center gap-4 pt-6 text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              <LayoutDashboard className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-black uppercase tracking-widest [writing-mode:vertical-rl]">Blueprint Snapshot</span>
            </button>
          )}
        </aside>

        <main ref={mainRef} className="flex-1 overflow-y-auto bg-gray-50/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            {step >= 6 && step <= 8 && (
              <div className="flex justify-end mb-4 -mt-2 sm:-mt-4">
                <button
                  type="button"
                  onClick={() => setShowTasksModal(true)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-indigo-100 bg-white text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition-colors"
                >
                  <ListTodo className="w-4 h-4" />
                  Review tasks ({data.tasks.filter((t) => t.trim()).length})
                </button>
              </div>
            )}
            <div>{renderStepContent()}</div>
            {step < 9 && (
              <div className="sticky bottom-0 z-10 mt-6 sm:mt-8 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 flex items-center justify-between border-t border-gray-100 bg-[#FAFAFC]/95 backdrop-blur">
                <button onClick={prevStep} disabled={step === 1} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-gray-400 hover:text-gray-900'}`}>
                  Back
                </button>
                <button 
                  onClick={nextStep} 
                  disabled={isNextDisabled}
                  className={`flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all ${isNextDisabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                >
                  {isFinalInputStep ? 'Finalize Blueprint' : 'Next Step'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
            {step === 9 && (
              <div className="sticky bottom-0 z-10 mt-6 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 border-t border-gray-100 bg-[#FAFAFC]/95 backdrop-blur">
                <div className="flex items-center gap-2">
                  <button onClick={prevStep} aria-label="Back" title="Back" className="flex items-center gap-2 p-2.5 sm:px-4 sm:py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 whitespace-nowrap">
                    <ChevronLeft className="w-4 h-4" /> <span className="hidden sm:inline">Back</span>
                  </button>
                  <button onClick={() => setStep(1)} aria-label="Restart" title="Restart" className="flex items-center gap-2 p-2.5 sm:px-4 sm:py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 whitespace-nowrap">
                    <RotateCcw className="w-4 h-4" /> <span className="hidden sm:inline">Restart</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={downloadImage} aria-label="Save Image" className="flex items-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-colors whitespace-nowrap">
                    <Download className="w-4 h-4" /> <span className="sm:hidden">Image</span><span className="hidden sm:inline">Save Image</span>
                  </button>
                  <button onClick={downloadPdf} aria-label="Save PDF" className="flex items-center gap-2 px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-900 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-black transition-colors whitespace-nowrap">
                    <Download className="w-4 h-4" /> <span className="sm:hidden">PDF</span><span className="hidden sm:inline">Save PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showTasksModal && (() => {
        const originalTasks = data.tasks.map((task, index) => ({ task, index })).filter((item) => item.task.trim());
        const redesigned = (data.redesignedTasks || []).filter((item) => item.task.trim());
        const showUsage = step >= 6;
        const badge = (human, label) => (
          <span className={`px-2 py-0.5 text-xs font-black uppercase rounded flex-shrink-0 ${human ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>{label}</span>
        );
        return (
          <div
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/40 p-3 sm:p-6"
            onClick={() => setShowTasksModal(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-tasks-title"
              className="w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-3xl bg-white shadow-2xl p-5 sm:p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="review-tasks-title" className="text-lg font-black text-gray-900">Review tasks</h2>
                  <p className="text-xs text-gray-500">{data.subject || 'Your assessment'}</p>
                </div>
                <button
                  ref={tasksCloseRef}
                  type="button"
                  onClick={() => setShowTasksModal(false)}
                  aria-label="Close"
                  className="px-3 py-1.5 rounded-xl bg-gray-100 text-xs font-bold text-gray-700 hover:bg-gray-200"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-black uppercase tracking-widest text-gray-400">{data.assessmentType === 'AI-Integrated' && redesigned.length > 0 ? 'Original tasks' : 'Tasks'}</p>
                {originalTasks.length > 0 ? (
                  <ol className="space-y-2">
                    {originalTasks.map(({ task, index }, i) => (
                      <li key={index} className="flex items-start justify-between gap-2 text-sm font-semibold text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                        <span className="flex gap-2 min-w-0">
                          <span className="text-indigo-500 font-black">{i + 1}.</span>
                          <span className="min-w-0 break-words leading-relaxed">{task}</span>
                        </span>
                        {showUsage && data.assessmentType === 'AI-Assisted' && badge(data.essentialTaskIndices.includes(index), data.essentialTaskIndices.includes(index) ? 'Human only' : 'AI permitted')}
                        {showUsage && data.assessmentType === 'AI-Free' && badge(true, 'Human only')}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm italic text-gray-400">No tasks added yet.</p>
                )}
              </div>

              {data.assessmentType === 'AI-Integrated' && redesigned.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">Redesigned tasks</p>
                  <ol className="space-y-2">
                    {redesigned.map((item, i) => (
                      <li key={i} className="flex items-start justify-between gap-2 text-sm font-semibold text-gray-700 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                        <span className="flex gap-2 min-w-0">
                          <span className="text-emerald-600 font-black">{i + 1}.</span>
                          <span className="min-w-0 break-words leading-relaxed">{item.task}</span>
                        </span>
                        {badge(item.usage === 'Human Only', item.usage)}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      <footer className="sticky bottom-0 z-20 shrink-0 border-t border-gray-100 bg-white/90 backdrop-blur px-4 py-2 text-center text-xs text-gray-500">
        Designed by the Ateneo SALT Institute, with the help of Claude Sonnet 5.5. <span className="whitespace-nowrap">Last updated {LAST_UPDATED}.</span>
      </footer>
    </div>
  );
};

export default App;