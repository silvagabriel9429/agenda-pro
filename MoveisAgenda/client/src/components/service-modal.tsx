import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X, User, MapPin, Bolt, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { FURNITURE_TYPES, FURNITURE_CATEGORIES, formatDuration, DIFFICULTY_LEVELS, PAYMENT_METHODS } from "@/lib/furniture-types";
import { formatDate } from "@/lib/date-utils";

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: string;
  selectedTime?: string;
}

const serviceFormSchema = z.object({
  // Client data
  clientName: z.string().min(1, "Nome é obrigatório"),
  clientPhone: z.string().min(1, "Telefone é obrigatório"),
  clientEmail: z.string().email("E-mail inválido").optional().or(z.literal("")),
  
  // Address data
  cep: z.string().min(1, "CEP é obrigatório"),
  street: z.string().min(1, "Endereço é obrigatório"),
  neighborhood: z.string().optional(),
  complement: z.string().optional(),
  
  // Service data
  furnitureType: z.string().min(1, "Tipo de móvel é obrigatório"),
  date: z.string().min(1, "Data é obrigatória"),
  startTime: z.string().min(1, "Horário é obrigatório"),
  price: z.number().min(0, "Valor deve ser maior que zero"),
  difficulty: z.string(),
  paymentMethod: z.string(),
  notes: z.string().optional(),
  isNewClient: z.boolean(),
  hasElevator: z.boolean(),
  isUrgent: z.boolean(),
});

type ServiceFormData = z.infer<typeof serviceFormSchema>;

export default function ServiceModal({ isOpen, onClose, selectedDate, selectedTime }: ServiceModalProps) {
  const [estimatedDuration, setEstimatedDuration] = useState<number>(0);
  const queryClient = useQueryClient();

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      clientName: "",
      clientPhone: "",
      clientEmail: "",
      cep: "",
      street: "",
      neighborhood: "",
      complement: "",
      furnitureType: "",
      date: selectedDate || formatDate(new Date()),
      startTime: selectedTime || "08:00",
      price: 0,
      difficulty: "medio",
      paymentMethod: "pix",
      notes: "",
      isNewClient: false,
      hasElevator: false,
      isUrgent: false,
    },
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: ServiceFormData) => {
      const clientData = {
        name: data.clientName,
        phone: data.clientPhone,
        email: data.clientEmail || null,
      };

      const serviceData = {
        furnitureType: data.furnitureType,
        date: data.date,
        startTime: data.startTime,
        estimatedDuration,
        price: data.price.toString(),
        difficulty: data.difficulty,
        paymentMethod: data.paymentMethod,
        notes: data.notes || null,
        isNewClient: data.isNewClient,
        hasElevator: data.hasElevator,
        isUrgent: data.isUrgent,
        status: "agendado",
        cep: data.cep,
        street: data.street,
        neighborhood: data.neighborhood || null,
        complement: data.complement || null,
        city: "São Paulo",
        state: "SP",
      };

      const response = await apiRequest("POST", "/api/services", {
        clientData,
        serviceData,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/weekly-summary"] });
      onClose();
      form.reset();
    },
  });

  const onSubmit = (data: ServiceFormData) => {
    createServiceMutation.mutate(data);
  };

  const handleFurnitureTypeChange = (value: string) => {
    form.setValue("furnitureType", value);
    const furnitureType = FURNITURE_TYPES.find(type => type.id === value);
    if (furnitureType) {
      setEstimatedDuration(furnitureType.estimatedMinutes);
    }
  };

  if (!isOpen) return null;

  const furnitureTypesByCategory = FURNITURE_TYPES.reduce((acc, type) => {
    if (!acc[type.category]) {
      acc[type.category] = [];
    }
    acc[type.category].push(type);
    return acc;
  }, {} as Record<string, typeof FURNITURE_TYPES>);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-screen overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900">Novo Serviço</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={24} />
          </Button>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Client Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <User className="mr-2 text-primary" size={20} />
                Informações do Cliente
              </h4>
              
              <div>
                <Label htmlFor="clientName">Nome Completo *</Label>
                <Input
                  id="clientName"
                  placeholder="Ex: João Silva"
                  {...form.register("clientName")}
                />
                {form.formState.errors.clientName && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.clientName.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="clientPhone">Telefone *</Label>
                <Input
                  id="clientPhone"
                  placeholder="(11) 99999-9999"
                  {...form.register("clientPhone")}
                />
                {form.formState.errors.clientPhone && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.clientPhone.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="clientEmail">E-mail</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  placeholder="cliente@email.com"
                  {...form.register("clientEmail")}
                />
                {form.formState.errors.clientEmail && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.clientEmail.message}</p>
                )}
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <MapPin className="mr-2 text-primary" size={20} />
                Endereço
              </h4>
              
              <div>
                <Label htmlFor="cep">CEP *</Label>
                <Input
                  id="cep"
                  placeholder="12345-678"
                  {...form.register("cep")}
                />
                {form.formState.errors.cep && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.cep.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="street">Rua *</Label>
                <Input
                  id="street"
                  placeholder="Rua das Flores, 123"
                  {...form.register("street")}
                />
                {form.formState.errors.street && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.street.message}</p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="neighborhood">Bairro</Label>
                  <Input
                    id="neighborhood"
                    placeholder="Centro"
                    {...form.register("neighborhood")}
                  />
                </div>
                <div>
                  <Label htmlFor="complement">Complemento</Label>
                  <Input
                    id="complement"
                    placeholder="Apto 45"
                    {...form.register("complement")}
                  />
                </div>
              </div>
            </div>

            {/* Service Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <Bolt className="mr-2 text-primary" size={20} />
                Detalhes do Serviço
              </h4>
              
              <div>
                <Label htmlFor="furnitureType">Tipo de Móvel *</Label>
                <Select onValueChange={handleFurnitureTypeChange} value={form.watch("furnitureType")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de móvel" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(furnitureTypesByCategory).map(([category, types]) => (
                      <div key={category}>
                        <div className="px-2 py-1 text-sm font-semibold text-gray-500">{category}</div>
                        {types.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name} ({formatDuration(type.estimatedMinutes)})
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.furnitureType && (
                  <p className="text-sm text-red-500 mt-1">{form.formState.errors.furnitureType.message}</p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Data *</Label>
                  <Input
                    id="date"
                    type="date"
                    {...form.register("date")}
                  />
                  {form.formState.errors.date && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.date.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="startTime">Horário de Início *</Label>
                  <Input
                    id="startTime"
                    type="time"
                    {...form.register("startTime")}
                  />
                  {form.formState.errors.startTime && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.startTime.message}</p>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="estimatedTime">Tempo Estimado</Label>
                  <Input
                    id="estimatedTime"
                    value={estimatedDuration > 0 ? formatDuration(estimatedDuration) : ""}
                    placeholder="Calculado automaticamente"
                    readOnly
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <Label htmlFor="price">Valor do Serviço *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="150.00"
                    {...form.register("price", { valueAsNumber: true })}
                  />
                  {form.formState.errors.price && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.price.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <Info className="mr-2 text-primary" size={20} />
                Informações Adicionais
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="difficulty">Dificuldade</Label>
                  <Select onValueChange={(value) => form.setValue("difficulty", value)} value={form.watch("difficulty")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIFFICULTY_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="paymentMethod">Forma de Pagamento</Label>
                  <Select onValueChange={(value) => form.setValue("paymentMethod", value)} value={form.watch("paymentMethod")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAYMENT_METHODS.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          {method.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="notes">Observações</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="Detalhes especiais, ferramentas extras, acesso ao local, etc."
                  {...form.register("notes")}
                />
              </div>
              
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <Checkbox
                    checked={form.watch("isNewClient")}
                    onCheckedChange={(checked) => form.setValue("isNewClient", checked === true)}
                  />
                  <span className="text-sm text-gray-700">Cliente novo</span>
                </label>
                <label className="flex items-center space-x-2">
                  <Checkbox
                    checked={form.watch("hasElevator")}
                    onCheckedChange={(checked) => form.setValue("hasElevator", checked === true)}
                  />
                  <span className="text-sm text-gray-700">Prédio com elevador</span>
                </label>
                <label className="flex items-center space-x-2">
                  <Checkbox
                    checked={form.watch("isUrgent")}
                    onCheckedChange={(checked) => form.setValue("isUrgent", checked === true)}
                  />
                  <span className="text-sm text-gray-700">Serviço urgente</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createServiceMutation.isPending}>
              {createServiceMutation.isPending ? "Salvando..." : "Salvar Serviço"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
