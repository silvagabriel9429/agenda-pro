import { type Client, type InsertClient, type Service, type InsertService, type ServiceWithClient } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Client operations
  getClient(id: string): Promise<Client | undefined>;
  getClientByPhone(phone: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;
  
  // Service operations
  getService(id: string): Promise<ServiceWithClient | undefined>;
  getServicesByDateRange(startDate: string, endDate: string): Promise<ServiceWithClient[]>;
  createService(service: InsertService): Promise<ServiceWithClient>;
  updateService(id: string, service: Partial<InsertService>): Promise<ServiceWithClient | undefined>;
  deleteService(id: string): Promise<boolean>;
  
  // Analytics
  getWeeklySummary(startDate: string, endDate: string): Promise<{
    totalServices: number;
    totalHours: number;
    totalRevenue: number;
    servicesByDay: { [date: string]: { services: number; hours: number; revenue: number } };
  }>;
}

export class MemStorage implements IStorage {
  private clients: Map<string, Client>;
  private services: Map<string, Service>;

  constructor() {
    this.clients = new Map();
    this.services = new Map();
  }

  async getClient(id: string): Promise<Client | undefined> {
    return this.clients.get(id);
  }

  async getClientByPhone(phone: string): Promise<Client | undefined> {
    return Array.from(this.clients.values()).find(
      (client) => client.phone === phone
    );
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const id = randomUUID();
    const client: Client = { 
      ...insertClient, 
      id,
      createdAt: new Date()
    };
    this.clients.set(id, client);
    return client;
  }

  async updateClient(id: string, clientData: Partial<InsertClient>): Promise<Client | undefined> {
    const client = this.clients.get(id);
    if (!client) return undefined;
    
    const updatedClient = { ...client, ...clientData };
    this.clients.set(id, updatedClient);
    return updatedClient;
  }

  async getService(id: string): Promise<ServiceWithClient | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;
    
    const client = this.clients.get(service.clientId);
    if (!client) return undefined;
    
    return { ...service, client };
  }

  async getServicesByDateRange(startDate: string, endDate: string): Promise<ServiceWithClient[]> {
    const servicesInRange = Array.from(this.services.values()).filter(
      (service) => service.date >= startDate && service.date <= endDate
    );
    
    const servicesWithClients: ServiceWithClient[] = [];
    for (const service of servicesInRange) {
      const client = this.clients.get(service.clientId);
      if (client) {
        servicesWithClients.push({ ...service, client });
      }
    }
    
    return servicesWithClients.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });
  }

  async createService(insertService: InsertService): Promise<ServiceWithClient> {
    const id = randomUUID();
    const service: Service = { 
      ...insertService, 
      id,
      createdAt: new Date()
    };
    this.services.set(id, service);
    
    const client = this.clients.get(service.clientId);
    if (!client) {
      throw new Error("Client not found");
    }
    
    return { ...service, client };
  }

  async updateService(id: string, serviceData: Partial<InsertService>): Promise<ServiceWithClient | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;
    
    const updatedService = { ...service, ...serviceData };
    this.services.set(id, updatedService);
    
    const client = this.clients.get(updatedService.clientId);
    if (!client) return undefined;
    
    return { ...updatedService, client };
  }

  async deleteService(id: string): Promise<boolean> {
    return this.services.delete(id);
  }

  async getWeeklySummary(startDate: string, endDate: string): Promise<{
    totalServices: number;
    totalHours: number;
    totalRevenue: number;
    servicesByDay: { [date: string]: { services: number; hours: number; revenue: number } };
  }> {
    const services = await this.getServicesByDateRange(startDate, endDate);
    
    let totalServices = 0;
    let totalHours = 0;
    let totalRevenue = 0;
    const servicesByDay: { [date: string]: { services: number; hours: number; revenue: number } } = {};
    
    for (const service of services) {
      totalServices++;
      totalHours += service.estimatedDuration / 60;
      totalRevenue += parseFloat(service.price);
      
      if (!servicesByDay[service.date]) {
        servicesByDay[service.date] = { services: 0, hours: 0, revenue: 0 };
      }
      
      servicesByDay[service.date].services++;
      servicesByDay[service.date].hours += service.estimatedDuration / 60;
      servicesByDay[service.date].revenue += parseFloat(service.price);
    }
    
    return {
      totalServices,
      totalHours,
      totalRevenue,
      servicesByDay
    };
  }
}

export const storage = new MemStorage();
