import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  UserPlus, 
  Settings2, 
  BarChart3, 
  ChevronRight, 
  DollarSign, 
  Users,
  BellRing
} from 'lucide-react';
import { User } from '../types';
import { toast } from 'sonner';

interface SuperAdminDashboardProps {
  user: User;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'agents' | 'settings'>('overview');

  return (
    <div className="space-y-6 pb-24">
      {/* Platform Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <ShieldCheck className="w-32 h-32" />
        </div>
        <div className="relative z-10">
          <p className="text-slate-500 text-sm font-medium mb-1">Total Platform Revenue</p>
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-4xl font-bold">$124,582</span>
            <span className="text-green-400 text-lg">.50</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/50">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Active Agents</p>
              <p className="text-xl font-bold">48</p>
            </div>
            <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/50">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Active Players</p>
              <p className="text-xl font-bold">3,120</p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <section className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 px-1">
          <Settings2 className="w-5 h-5 text-purple-400" />
          Management
        </h3>
        
        <div className="grid gap-3">
          <button className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-2xl hover:border-purple-500/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-100">Invite New Agent</p>
                <p className="text-xs text-slate-500">Generate a signed invitation link</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
          </button>

          <button className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-2xl hover:border-purple-500/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
                <Settings2 className="w-6 h-6 text-amber-500" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-100">Platform Settings</p>
                <p className="text-xs text-slate-500">Fees, commissions, and limits</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
          </button>

          <button className="flex items-center justify-between p-4 bg-slate-900 border border-slate-800 rounded-2xl hover:border-purple-500/50 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center">
                <BellRing className="w-6 h-6 text-red-400" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-100">System Broadcast</p>
                <p className="text-xs text-slate-500">Emergency alert to all users</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
          </button>
        </div>
      </section>

      {/* Recent Agent Activity */}
      <section className="space-y-4">
        <h3 className="font-bold flex items-center gap-2 px-1">
          <BarChart3 className="w-5 h-5 text-green-400" />
          Agent Activity
        </h3>
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-800 rounded-full border border-slate-700 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=Agent${i}`} alt="Agent" />
                </div>
                <div>
                  <p className="text-sm font-bold">Top_Agent_{i}</p>
                  <p className="text-[10px] text-slate-500">Last game: 15 mins ago</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-100">$1,450.00</p>
                <p className="text-[10px] text-green-400 font-bold uppercase">Volume</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;