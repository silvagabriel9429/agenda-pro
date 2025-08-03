import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, User, MapPin, Bolt, Info, Edit, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { type ServiceWithClient } from "@shared/schema";
import { getFurnitureType, formatDuration, DIFFICULTY_LEVELS, PAYMENT_METHODS, SERVICE_STATUS } from "@/lib/furniture-types";

interface ServiceDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: ServiceWithClient | null;
  onEdit: (service: ServiceWithClient) => void;
}

export default function ServiceDetailsModal({ isOpen, onClose, service, onEdit }: ServiceDetailsModalProps) {
  const queryClient = useQueryClient();

  const updateServiceMutation = useMutation({
    mutationFn: async (data: { id: string; status: string }) => {
      const response = await apiRequest("PATCH", `/api/services/${data.id}`, { status: data.status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/weekly-summary"] });
      onClose();
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/weekly-summary"] });
      onClose();
    },
  });

  if (!isOpen || !service) return null;

  const furnitureType = getFurnitureType(service.furnitureType);
  const difficultyLevel = DIFFICULTY_LEVELS.find(d => d.value === service.difficulty);
  const paymentMethod = PAYMENT_METHODS.find(p => p.value === service.paymentMethod);
  const status = SERVICE_STATUS.find(s => s.value === service.status);

  const handleComplete = () => {
    updateServiceMutation.mutate({ id: service.id, status: "concluido" });
  };

  const handleDelete = () => {
    if (confirm("Tem certeza que deseja excluir este serviço?")) {
      deleteServiceMutation.mutate(service.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900">Detalhes do Serviço</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={24} />
          </Button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="mr-2 text-primary" size={20} />
                Cliente
              </h4>
              <div className="space-y-2">
                <p><span className="font-medium">Nome:</span> {service.client.name}</p>
                <p><span className="font-medium">Telefone:</span> {service.client.phone}</p>
                {service.client.email && (
                  <p><span className="font-medium">E-mail:</span> {service.client.email}</p>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MapPin className="mr-2 text-primary" size={20} />
                Endereço
              </h4>
              <div className="space-y-2">
                <p>{service.street}</p>
                {service.complement && <p>{service.complement}</p>}
                {service.neighborhood && <p>{service.neighborhood}</p>}
                <p>CEP: {service.cep}</p>
                <p>{service.city} - {service.state}</p>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Bolt className="mr-2 text-primary" size={20} />
                Serviço
              </h4>
              <div className="space-y-2">
                <p><span className="font-medium">Móvel:</span> {furnitureType?.name || service.furnitureType}</p>
                <p><span className="font-medium">Data:</span> {new Date(service.date).toLocaleDateString('pt-BR')}</p>
                <p><span className="font-medium">Horário:</span> {service.startTime}</p>
                <p><span className="font-medium">Duração:</span> {formatDuration(service.estimatedDuration)}</p>
                <p><span className="font-medium">Valor:</span> R$ {parseFloat(service.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Info className="mr-2 text-primary" size={20} />
                Detalhes
              </h4>
              <div className="space-y-2">
                <p className="flex items-center gap-2">
                  <span className="font-medium">Dificuldade:</span>
                  <Badge variant="secondary" className={`bg-${difficultyLevel?.color}-100 text-${difficultyLevel?.color}-800`}>
                    {difficultyLevel?.label}
                  </Badge>
                </p>
                <p className="flex items-center gap-2">
                  <span className="font-medium">Pagamento:</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {paymentMethod?.label}
                  </Badge>
                </p>
                <p className="flex items-center gap-2">
                  <span className="font-medium">Status:</span>
                  <Badge variant="secondary" className={`bg-${status?.color}-100 text-${status?.color}-800`}>
                    {status?.label}
                  </Badge>
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {service.isNewClient && (
                    <Badge variant="outline">Cliente Novo</Badge>
                  )}
                  {service.hasElevator && (
                    <Badge variant="outline">Elevador</Badge>
                  )}
                  {service.isUrgent && (
                    <Badge variant="outline" className="border-red-300 text-red-700">
                      Urgente
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {service.notes && (
            <div className="mt-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Observações</h4>
              <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{service.notes}</p>
            </div>
          )}

          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <Button variant="outline" onClick={() => onEdit(service)}>
              <Edit size={16} className="mr-2" />
              Editar
            </Button>
            {service.status === "agendado" && (
              <Button 
                onClick={handleComplete}
                disabled={updateServiceMutation.isPending}
                className="bg-secondary hover:bg-emerald-600"
              >
                <Check size={16} className="mr-2" />
                Marcar como Concluído
              </Button>
            )}
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleteServiceMutation.isPending}
            >
              <Trash2 size={16} className="mr-2" />
              Excluir
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
