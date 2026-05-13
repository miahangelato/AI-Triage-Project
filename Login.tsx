import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, CheckCircle2, TrendingUp, User, Copy, Archive, Trash2, Send, Edit3, Check } from 'lucide-react';

interface Enquiry {
  id: string;
  clientName: string;
  clientEmail: string;
  subject: string;
  content: string;
  timestamp: any;
  status: 'new' | 'processing' | 'resolved' | 'archived';
  category?: string;
  urgency?: 'low' | 'medium' | 'high' | 'emergency';
  sentiment?: string;
  aiDraft?: string;
  confidenceScore?: number;
  reasoning?: string;
  forwardedTo?: string;
  sentResponse?: string;
  respondedAt?: any;
}

const UrgencyBadge = ({ level }: { level?: string }) => {
  const colors: Record<string, string> = {
    emergency: 'bg-red-500 text-white shadow-sm ring-1 ring-red-600',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    medium: 'bg-blue-50 text-blue-700 border-blue-200',
    low: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  return (
    <span className={`text-[9px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full ${colors[level || 'low']}`}>
      {level || 'unknown'}
    </span>
  );
};

const ConfidenceIndicator = ({ score = 0 }: { score?: number }) => {
  const percent = Math.round(score * 100);
  const color = percent > 85 ? 'text-emerald-500' : percent > 60 ? 'text-amber-500' : 'text-red-500';
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${percent > 85 ? 'bg-emerald-500' : percent > 60 ? 'bg-amber-500' : 'bg-red-500'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className={`text-[9px] font-bold ${color}`}>{percent}% confidence</span>
    </div>
  );
};

const AIBadge = ({ label }: { label: string }) => (
  <span className="bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-tight">
    AI: {label}
  </span>
);

const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    new: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    resolved: 'bg-slate-100 text-slate-600 border-slate-200',
    archived: 'bg-slate-50 text-slate-400 border-slate-100',
  };
  return (
    <span className={`text-[10px] uppercase font-bold border px-2 py-0.5 rounded ${colors[status]}`}>
      {status}
    </span>
  );
};

export const EnquiryDashboard = ({ filter, onFilterChange }: { filter: string, onFilterChange: (f: string) => void }) => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const [editedDraft, setEditedDraft] = useState("");
  const [copying, setCopying] = useState(false);
  const [isForwarding, setIsForwarding] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState<string | null>(null);

  useEffect(() => {
    if (errorStatus || successStatus) {
      const timer = setTimeout(() => {
        setErrorStatus(null);
        setSuccessStatus(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errorStatus, successStatus]);

  useEffect(() => {
    const q = query(collection(db, 'enquiries'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Enquiry));
      setEnquiries(data);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'enquiries');
    });
    return () => unsubscribe();
  }, []);

  const filteredEnquiries = enquiries.filter(enq => {
    if (filter === 'active') return enq.status !== 'archived' && !enq.forwardedTo;
    if (filter === 'forwarded') return enq.status !== 'archived' && !!enq.forwardedTo;
    if (filter === 'archived') return enq.status === 'archived';
    return true;
  });

  const selectedEnquiry = enquiries.find(e => e.id === selectedId);

  useEffect(() => {
    if (selectedEnquiry?.aiDraft) {
      setEditedDraft(selectedEnquiry.aiDraft);
      setIsEditingDraft(false);
      setShowDeleteConfirm(false);
    }
  }, [selectedId]);

  const updateStatus = async (id: string, status: Enquiry['status']) => {
    try {
      await updateDoc(doc(db, 'enquiries', id), { status });
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
    }
  };

  const sendResponse = async (id: string) => {
    setIsSending(true);
    try {
      await updateDoc(doc(db, 'enquiries', id), { 
        status: 'resolved',
        sentResponse: editedDraft,
        respondedAt: serverTimestamp()
      });
      setIsEditingDraft(false);
      // Simulate email sending delay
      setTimeout(() => setIsSending(false), 800);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
      setIsSending(false);
    }
  };

  const forwardToTeam = async (id: string, team: string) => {
    setIsForwarding(true);
    setErrorStatus(null);
    try {
      await updateDoc(doc(db, 'enquiries', id), { 
        status: 'processing',
        forwardedTo: team
      });
      
      setSuccessStatus(`Successfully forwarded to ${team}`);
      
      // Keep selection for a moment so user sees the change
      setTimeout(() => {
        if (filter === 'active') {
          setSelectedId(null);
        }
        setIsForwarding(false);
      }, 1500);
    } catch (error) {
      setErrorStatus("Failed to forward. Please check permissions.");
      handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
      setIsForwarding(false);
    }
  };

  const deleteEnquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setSelectedId(null);
      setShowDeleteConfirm(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopying(true);
    setTimeout(() => setCopying(false), 2000);
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* List */}
      <div className="w-80 border-r border-slate-200 flex flex-col bg-white">
        <div className="p-4 border-b border-slate-100 flex justify-between bg-slate-50/50">
          <div className="flex gap-4">
            <button 
              onClick={() => onFilterChange('active')}
              className={`text-xs font-bold uppercase tracking-widest transition-colors ${filter === 'active' ? 'text-brand' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Active
            </button>
            <button 
              onClick={() => onFilterChange('forwarded')}
              className={`text-xs font-bold uppercase tracking-widest transition-colors ${filter === 'forwarded' ? 'text-brand' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Forwarded
            </button>
            <button 
              onClick={() => onFilterChange('archived')}
              className={`text-xs font-bold uppercase tracking-widest transition-colors ${filter === 'archived' ? 'text-brand' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Archived
            </button>
          </div>
          <span className="text-[10px] font-medium text-slate-400">({filteredEnquiries.length})</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredEnquiries.map((enq) => (
            <motion.div
              key={enq.id}
              layoutId={enq.id}
              onClick={() => setSelectedId(enq.id)}
              className={`p-4 border-b border-slate-100 cursor-pointer transition-all relative ${
                selectedId === enq.id ? 'bg-indigo-50/50 border-l-4 border-brand' : 'hover:bg-slate-50 border-l-4 border-transparent'
              } ${enq.urgency === 'emergency' ? 'status-urgent' : ''}`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] text-slate-400 font-medium">
                  {enq.timestamp?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || 'JUST NOW'}
                </span>
                <UrgencyBadge level={enq.urgency} />
              </div>
              <h3 className={`font-bold text-sm truncate mb-1 ${selectedId === enq.id ? 'text-brand' : ''}`}>{enq.subject}</h3>
              <p className="text-xs text-slate-500 truncate mb-2">
                {enq.clientName}
              </p>
              <div className="flex flex-wrap gap-1 items-center">
                {enq.category && <AIBadge label={enq.category} />}
                <StatusBadge status={enq.status} />
                {enq.forwardedTo && (
                  <span className="text-[9px] font-black text-emerald-600 uppercase border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                    <Check size={10} /> {enq.forwardedTo}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col bg-white overflow-y-auto">
        <AnimatePresence mode="wait">
          {selectedEnquiry ? (
            <motion.div
              key={selectedEnquiry.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="p-10 max-w-4xl"
            >
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3 text-xs text-slate-400 font-medium uppercase tracking-wider">
                  <span>Ref: #{selectedEnquiry.id.slice(0, 8).toUpperCase()}</span>
                  <span>&bull;</span>
                  <span>Status: {selectedEnquiry.status}</span>
                </div>
                <div className="flex gap-2 items-center">
                  {showDeleteConfirm ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-lg p-1 px-2"
                    >
                      <span className="text-[10px] font-bold text-red-600 uppercase">Confirm?</span>
                      <button 
                        onClick={() => deleteEnquiry(selectedEnquiry.id)}
                        className="px-2 py-1 bg-red-500 text-white text-[10px] font-bold rounded hover:bg-red-600 transition-colors"
                      >
                        YES
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="px-2 py-1 bg-slate-200 text-slate-600 text-[10px] font-bold rounded hover:bg-slate-300 transition-colors"
                      >
                        NO
                      </button>
                    </motion.div>
                  ) : (
                    <>
                      <button 
                        onClick={() => updateStatus(selectedEnquiry.id, 'archived')}
                        className="p-2 text-slate-400 hover:text-brand transition-colors"
                        title="Archive"
                      >
                        <Archive size={18} />
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm(true)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-start mb-8 border-b border-slate-100 pb-8">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">{selectedEnquiry.subject}</h2>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <User size={14} />
                    <span className="font-bold text-slate-700">{selectedEnquiry.clientName}</span>
                    <span>&lt;{selectedEnquiry.clientEmail}&gt;</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <div className="flex gap-2">
                    <select 
                      onChange={(e) => forwardToTeam(selectedEnquiry.id, e.target.value)}
                      value={selectedEnquiry.forwardedTo || ""}
                      disabled={isForwarding}
                      className={`px-4 py-2.5 border text-xs font-bold rounded-xl focus:ring-2 focus:ring-brand outline-none cursor-pointer transition-colors ${
                        isForwarding ? 'bg-slate-100 text-slate-400' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <option value="" disabled>Forward to Team...</option>
                      <option value="Maintenance">Maintenance Team</option>
                      <option value="Finance">Finance / Levies</option>
                      <option value="Legal">Legal & Compliance</option>
                      <option value="Insurance">Insurance Claims</option>
                    </select>

                    <button 
                      onClick={() => updateStatus(selectedEnquiry.id, 'resolved')}
                      disabled={selectedEnquiry.status === 'resolved'}
                      className="px-6 py-2.5 bg-brand text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-brand-dark transition-all disabled:opacity-30"
                    >
                      {selectedEnquiry.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
                    </button>
                  </div>
                  
                  {successStatus && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100"
                    >
                      <CheckCircle2 size={12} /> {successStatus}
                    </motion.div>
                  )}
                  
                  {errorStatus && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-[10px] font-bold text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100"
                    >
                      <Check size={12} className="rotate-45" /> {errorStatus}
                    </motion.div>
                  )}

                  {selectedEnquiry.forwardedTo && !successStatus && (
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                      <CheckCircle2 size={12} /> Successfully Routed to {selectedEnquiry.forwardedTo}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-slate-200 mb-10 shadow-sm flex flex-col gap-4 relative overflow-hidden group">
                <div className="flex justify-between items-center relative z-10">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-[10px] font-black text-brand uppercase tracking-[0.2em] flex items-center gap-2">
                      <TrendingUp size={14} className="animate-pulse" /> AI Analysis Engine
                    </h3>
                    <ConfidenceIndicator score={selectedEnquiry.confidenceScore} />
                  </div>
                  <UrgencyBadge level={selectedEnquiry.urgency} />
                </div>
                <div className="relative z-10 pt-2">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Classified as <span className="font-bold text-slate-900 bg-indigo-50 px-2 py-0.5 rounded">"{selectedEnquiry.category}"</span> with <span className="font-bold text-slate-900 underline decoration-indigo-200 underline-offset-4">{selectedEnquiry.sentiment}</span> sentiment. 
                  </p>
                  {selectedEnquiry.reasoning && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-2xl border-l-4 border-brand/20">
                      <p className="text-xs text-slate-500 italic leading-relaxed">
                        "{selectedEnquiry.reasoning}"
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-10">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Original Message Content</h3>
                  <div className="text-sm text-slate-700 leading-relaxed bg-slate-50/50 p-8 rounded-xl border border-slate-100 italic whitespace-pre-wrap">
                    "{selectedEnquiry.content}"
                  </div>
                </div>

                {selectedEnquiry.aiDraft && selectedEnquiry.status !== 'resolved' && (
                  <div className="border-t border-slate-100 mt-10 pt-10">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-6">
                        <h3 className="text-[10px] font-bold text-brand uppercase tracking-widest whitespace-nowrap">AI Response Draft</h3>
                        <div className="h-4 w-px bg-slate-200" />
                        <button 
                          onClick={() => setIsEditingDraft(!isEditingDraft)}
                          className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-brand transition-all hover:translate-x-1"
                        >
                          {isEditingDraft ? <Check size={14} className="text-emerald-500" /> : <Edit3 size={14} />}
                          {isEditingDraft ? 'DONE EDITING' : 'EDIT DRAFT'}
                        </button>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(editedDraft)}
                        className="flex items-center gap-2 text-[10px] font-bold text-brand hover:text-brand-dark transition-all group"
                      >
                        {copying ? <CheckCircle2 size={14} /> : <Copy size={14} className="group-hover:scale-110 transition-transform" />}
                        {copying ? 'COPIED!' : 'COPY DRAFT'}
                      </button>
                    </div>
                    
                    <div className="bg-slate-50/50 border border-slate-200 rounded-3xl p-0 shadow-inner relative overflow-hidden group">
                      {isEditingDraft ? (
                        <textarea 
                          value={editedDraft}
                          onChange={(e) => setEditedDraft(e.target.value)}
                          className="w-full p-8 bg-transparent text-sm text-slate-700 leading-relaxed outline-none min-h-[180px] focus:ring-0 resize-none font-medium"
                          autoFocus
                          placeholder="Refine your response here..."
                        />
                      ) : (
                        <div className="p-8 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[180px] font-medium">
                          {editedDraft}
                        </div>
                      )}
                      
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 text-[10px] font-medium text-slate-400 italic">
                        <div className="flex gap-0.5">
                          <span className="w-1 h-1 bg-brand rounded-full animate-pulse"></span>
                          <span className="w-1 h-1 bg-brand rounded-full animate-pulse delay-75"></span>
                        </div>
                        Always verify AI drafts before sending to clients.
                      </div>
                      <button 
                        onClick={() => sendResponse(selectedEnquiry.id)}
                        disabled={isSending}
                        className="flex items-center gap-3 px-8 py-3.5 bg-brand text-white text-[11px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 hover:bg-brand-dark hover:shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
                      >
                        {isSending ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                          <Send size={15} />
                        )}
                        {isSending ? 'SENDING...' : 'SEND TO CLIENT'}
                      </button>
                    </div>
                  </div>
                )}

                {selectedEnquiry.status === 'resolved' && (
                  <div className="border-t border-slate-100 pt-10">
                     <h3 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-4">Official Reply Sent</h3>
                     <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-8 text-sm text-slate-700 leading-relaxed italic">
                        "{selectedEnquiry.sentResponse || selectedEnquiry.aiDraft}"
                     </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center opacity-20">
               <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                  <Clock size={32} />
               </div>
               <p className="font-bold text-lg">Select enquiry to review</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
