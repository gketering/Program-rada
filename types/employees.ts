export type EmployeeStatus = "Aktivan" | "Neaktivan";

export type EmploymentType = "Stalno zaposlen" | "Honorarno" | "Sezonski";

export type EmployeePosition = {
  id: string;
  name: string;
};

export type Employee = {
  id: string;
  code: string;
  firstName: string;
  lastName: string;
  position: string;
  employmentType: EmploymentType;
  phone: string;
  email: string;
  birthDate: string;
  address: string;
  city: string;
  jmbg: string;
  idCardNumber: string;
  accountNumber: string;
  bankName: string;
  hireDate: string;
  hourlyRate: number;
  dailyRate: number;
  monthlySalary: number;
  note: string;
  status: EmployeeStatus;
  eventConnections: number;
  createdAt: string;
  updatedAt: string;
};
