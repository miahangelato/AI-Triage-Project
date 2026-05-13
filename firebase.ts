import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Users, BadgeCheck, ArrowRightLeft, Clock, CheckCircle2 } from 'lucide-react';

interface Enquiry {
  id: string;
  status: string;
  subject: string;
  clientName: string;
  timestamp: any;
  forwardedTo?: string;
  category?: string;
  urgency?: string;
}

interface TeamGroup {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
}

const GROUPS: TeamGroup[] = [
  { 
    id: 'Maintenance', 
    name: 'Maintenance Team', 
    description: 'Handles all property repairs, maintenance requests, and site inspections.',
    icon: Users,
    color: 'text-blue-600 bg-blue-50'
  },
  { 
    id: 'Finance', 
    name: 'Finance / Levies', 
    description: 'Specializes in levy enquiries, payment plans, and financial reporting.',
    icon: Users,
    color: 'text-emerald-600 bg-emerald-50'
  },
  { 
    id: 'Legal', 
    name: 'Legal & Compliance', 
    description: 'Focuses on bylaws, dispute resolution, and insurance policy compliance.',
    icon: Users,
    color: 'text-amber-600 bg-amber-50'
  },
  { 
    id: 'Insurance', 
    name: 'Insurance Claims', 
    description: 'Manages claims processing, policy renewals, and incident assessments.',
    icon: Users,
    color: 'text-purple-600 bg-purple-50'
  }
];

export const TeamManagement = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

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

  const getStats = (teamId: string) => {
    const teamEnquiries = enquiries.filter(enq => 
      enq.forwardedTo?.includes(teamId) || enq.forwardedTo === teamId
    );
    
    return {
      active: teamEnquiries.filter(e => e.status !== 'resolved' && e.status !== 'archived').length,
      resolved: teamEnquiries.filter(e => e.status === 'resolved').length,
      list: teamEnquiries
    };
  };

  const selectedGroup = GROUPS.find(g => g.id === selectedGroupId);
  const selectedStats = selectedGroupId ? getStats(selectedGroupId) : null;

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-widest mb-4">
             <ArrowRightLeft size={16} />
             Departmental Triage
          </div>
          <h2 className="text-4xl font-bold tracking-tighter mb-4 text-slate-900">Functional Groups</h2>
          <p className="text-slate-600 text-lg border-l-4 border-brand pl-6 leading-relaxed max-w-2xl">
            Monitor the distribution of enquiries across specialized departments. This view ensures that AI-forwarded tasks are reaching the correct domain experts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {GROUPS.map((group) => {
            const stats = getStats(group.id);
            return (
              <button 
                key={group.id} 
                onClick={() => setSelectedGroupId(group.id)}
                className={`text-left bg-white p-8 rounded-3xl border transition-all flex flex-col justify-between group ${
                  selectedGroupId === group.id ? 'border-brand ring-4 ring-indigo-50 shadow-lg' : 'border-slate-200 shadow-sm hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-6">
                    <div className={`w-14 h-14 ${group.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                      <group.icon size={28} />
                    </div>
                    {selectedGroupId === group.id && (
                      <div className="w-6 h-6 rounded-full bg-brand flex items-center justify-center text-white">
                        <CheckCircle2 size={14} />
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{group.name}</h3>
                  <p className="text-xs text-slate-500 mb-8 leading-relaxed">
                    {group.description}
                  </p>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1 bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                      <Clock size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-tighter">Queue</p>
                      <p className="text-lg font-bold text-slate-700">{stats.active}</p>
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-50 rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-tighter">Resolved</p>
                      <p className="text-lg font-bold text-slate-700">{stats.resolved}</p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedGroupId && selectedGroup && selectedStats && (
          <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden mb-12">
            <div className={`p-6 border-b border-slate-100 flex items-center justify-between ${selectedGroup.color.split(' ')[1]}`}>
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl bg-white shadow-sm ${selectedGroup.color.split(' ')[0]}`}>
                  <selectedGroup.icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{selectedGroup.name} Queue</h3>
                  <p className="text-xs text-slate-500">{selectedStats.active} pending items</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedGroupId(null)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest"
              >
                Close List
              </button>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {selectedStats.list.length === 0 ? (
                <div className="p-20 text-center text-slate-400">
                  <Clock size={48} className="mx-auto mb-4 opacity-10" />
                  <p className="text-sm font-medium">No enquiries forwarded yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {selectedStats.list.map((enq) => (
                    <div key={enq.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                           <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                             enq.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                           }`}>
                             {enq.status}
                           </span>
                           <span className="text-[10px] text-slate-400 font-medium">
                             {enq.timestamp?.toDate().toLocaleDateString()}
                           </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-brand transition-colors">
                          {enq.subject}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          From: <span className="font-medium text-slate-700">{enq.clientName}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                         <div className={`text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-500`}>
                            {enq.category || 'Uncategorized'}
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white/50 backdrop-blur-sm border border-slate-200 rounded-3xl p-8 flex items-start gap-6">
          <div className="bg-brand p-3 rounded-2xl shadow-lg shadow-indigo-100 text-white">
            <BadgeCheck size={24} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Triage Accuracy Monitoring</h4>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">
              The AI model analyzes semantic markers in enquiry content—such as mentions of "leaks", "levies", or "bylaws"—to automatically suggest these mappings. If you notice an imbalance, review the <b>Reasoning</b> logs in individual enquiry details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

