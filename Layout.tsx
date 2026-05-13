import { useState, FormEvent } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { analyzeEnquiry } from '../lib/gemini';
import { motion } from 'motion/react';
import { Send, CheckCircle } from 'lucide-react';

export const ClientPortal = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // AI Processing: Triage the enquiry BEFORE saving
      // This simulates an intelligent intake system
      const analysis = await analyzeEnquiry(content, subject);

      const enquiryData = {
        clientName: name,
        clientEmail: email,
        subject,
        content,
        timestamp: serverTimestamp(),
        status: 'new',
        ...analysis
      };

      await addDoc(collection(db, 'enquiries'), enquiryData);
      setSubmitted(true);
    } catch (error) {
       handleFirestoreError(error, OperationType.WRITE, 'enquiries');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white text-center">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }}
          className="text-green-500 mb-4"
        >
          <CheckCircle size={64} />
        </motion.div>
        <h2 className="text-3xl font-bold mb-2 tracking-tight">Enquiry Received</h2>
        <p className="text-muted max-w-md mx-auto mb-8">
          Thank you for contacting Strata Management Consultants. Our team (and our AI triage assistant) has received your request and will be in touch shortly.
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="px-6 py-2 bg-ink text-white font-bold uppercase tracking-widest text-xs hover:opacity-90 transition-opacity"
        >
          Back to Portal
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto py-12">
        <div className="mb-12">
          <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-widest mb-4">
             <div className="w-4 h-4 bg-brand rounded shadow-sm flex items-center justify-center text-[10px] text-white">C</div>
             Direct Portal Access
          </div>
          <h2 className="text-4xl font-bold tracking-tighter mb-4 text-slate-900">Enquiry Triage</h2>
          <p className="text-slate-600 text-lg border-l-4 border-brand pl-6 leading-relaxed">
            Submit your request for fast-track processing. Our AI sorting engine routing ensures the right team member handles your case immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-10 rounded-2xl border border-slate-200 shadow-sm">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Full Name</label>
              <input 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:bg-white focus:border-brand transition-all outline-none text-sm font-medium"
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Email Address</label>
              <input 
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:bg-white focus:border-brand transition-all outline-none text-sm font-medium"
                placeholder="john@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Subject</label>
            <input 
              required
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:bg-white focus:border-brand transition-all outline-none text-sm font-medium"
              placeholder="e.g., Repair Request - Unit 402"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Message / Enquiry Details</label>
            <textarea 
              required
              rows={6}
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full p-4 bg-slate-50 rounded-xl border border-slate-100 focus:bg-white focus:border-brand transition-all outline-none text-sm font-medium leading-relaxed"
              placeholder="Please describe your enquiry in detail..."
            />
          </div>

          <div className="pt-6">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-brand text-white font-bold uppercase tracking-[0.2em] rounded-xl flex items-center justify-center gap-3 hover:bg-brand-dark shadow-lg shadow-indigo-100 disabled:opacity-50 transition-all group"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  AI ANALYZING...
                </span>
              ) : (
                <>
                  Submit Request <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 flex items-center gap-4 text-slate-400 justify-center">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest">
               <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
               SECURE ENCRYPTION ACTIVE
            </div>
        </div>
      </div>
    </div>
  );
};
