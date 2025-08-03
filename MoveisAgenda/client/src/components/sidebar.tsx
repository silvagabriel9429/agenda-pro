import { Calendar, Plus, Users, BarChart3, Settings, Bolt } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  weeklySummary?: {
    totalServices: number;
    totalHours: number;
    totalRevenue: number;
  };
}

export default function Sidebar({ activeTab, onTabChange, weeklySummary }: SidebarProps) {
  const navItems = [
    { id: "agenda", label: "Agenda Semanal", icon: Calendar },
    { id: "novo-servico", label: "Novo Serviço", icon: Plus },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "relatorios", label: "Relatórios", icon: BarChart3 },
    { id: "configuracoes", label: "Configurações", icon: Settings },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Bolt className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Agenda Pro</h1>
            <p className="text-sm text-gray-500">Montador Profissional</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="p-4 flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg w-full text-left transition-colors",
                    isActive 
                      ? "bg-primary text-white" 
                      : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Weekly Summary */}
      {weeklySummary && (
        <div className="p-4 border-t border-gray-200">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Resumo da Semana</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Serviços:</span>
                <span className="font-medium">{weeklySummary.totalServices}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Horas:</span>
                <span className="font-medium">{Math.round(weeklySummary.totalHours)}h</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Faturamento:</span>
                <span className="font-medium text-secondary">
                  R$ {weeklySummary.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
