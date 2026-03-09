# Integrated Kidney Care (IKC) Patient Management System

A full-stack healthcare application designed to manage Chronic Kidney Disease (CKD) patients in a nephrology clinic environment.

The system enables healthcare providers to manage patient records, track kidney profiles, record lab results, perform structured clinical assessments, manage insurance information, and analyze patient data through an analytics dashboard.

---

+---------------------+
|   Angular Frontend  |
|---------------------|
| UI Components       |
| Route Guards        |
| HTTP Services       |
+----------+----------+
           |
           | HTTP / REST API
           v
+----------------------------+
| ASP.NET Core Web API       |
|----------------------------|
| Controllers                |
| Services (Business Logic)  |
| Repositories (Data Access) |
| Middleware (Auth, Logging) |
+-------------+--------------+
              |
              | Entity Framework Core
              v
+-----------------------------+
|        SQL Server           |
|-----------------------------|
| Patients                    |
| Kidney Profiles             |
| Lab Results                 |
| Clinical Assessments        |
| Assessment Templates        |
| Insurance                   |
| Users & Roles               |
+-----------------------------+

# Tech Stack

Frontend  
Angular 21  
TypeScript  
SCSS / Angular Material  
RxJS

Backend  
ASP.NET Core (.NET 8)  
Entity Framework Core  
SQL Server

Security  
JWT Authentication  
Role-Based Access Control (RBAC)

Architecture  
Controller → Service → Repository Pattern

---

# Key Features

Patient Registration and Management

Kidney Profile Tracking (CKD stage, dialysis information)

Lab Results Management

Dynamic Clinical Assessment Engine

Insurance Management

Role-Based Access Control

Healthcare Analytics Dashboard

Global Exception Handling and Logging

JWT Authentication and Authorization

---

# System Roles

Admin
- Manage users
- Create clinical assessment templates
- Manage insurance records
- Access system-wide analytics

Doctor
- View assigned patients
- Update kidney profiles
- Record lab results
- Create and complete clinical assessments

Nurse
- View patient medical information
- Assist in reviewing lab results and assessments

Receptionist
- Register new patients
- Manage patient insurance
- View patient list

---

# Project Structure
# Integrated Kidney Care (IKC) Patient Management System

A full-stack healthcare application designed to manage Chronic Kidney Disease (CKD) patients in a nephrology clinic environment.

The system enables healthcare providers to manage patient records, track kidney profiles, record lab results, perform structured clinical assessments, manage insurance information, and analyze patient data through an analytics dashboard.

---

# Tech Stack

Frontend  
Angular 21  
TypeScript  
SCSS / Angular Material  
RxJS

Backend  
ASP.NET Core (.NET 8)  
Entity Framework Core  
SQL Server

Security  
JWT Authentication  
Role-Based Access Control (RBAC)

Architecture  
Controller → Service → Repository Pattern

---

# Key Features

Patient Registration and Management

Kidney Profile Tracking (CKD stage, dialysis information)

Lab Results Management

Dynamic Clinical Assessment Engine

Insurance Management

Role-Based Access Control

Healthcare Analytics Dashboard

Global Exception Handling and Logging

JWT Authentication and Authorization

---

# System Roles

Admin
- Manage users
- Create clinical assessment templates
- Manage insurance records
- Access system-wide analytics

Doctor
- View assigned patients
- Update kidney profiles
- Record lab results
- Create and complete clinical assessments

Nurse
- View patient medical information
- Assist in reviewing lab results and assessments

Receptionist
- Register new patients
- Manage patient insurance
- View patient list

---

# Project Structure
ikc-patient-management
│
├── backend
│ └── PatRegAPI
│ ├── Controllers
│ ├── Services
│ ├── Repositories
│ ├── Models
│ └── Middleware
│
├── frontend
│ └── patregui
│ ├── src
│ ├── app
│ └── core
│
└── README.md


---

# Architecture Overview

The system follows a layered architecture:

Controller Layer  
Handles HTTP requests and responses.

Service Layer  
Contains business logic and validation.

Repository Layer  
Handles database operations using Entity Framework Core.

Database  
SQL Server stores patient records, assessments, insurance data, and clinical information.

Frontend  
Angular application that communicates with the backend API.

---

# Authentication & Authorization

Authentication is implemented using JWT tokens.

The backend secures endpoints using:


[Authorize(Roles = "Admin,Doctor")]


Frontend uses route guards and role checks to control UI access.

---

# Running the Project

## Backend

Navigate to backend folder:


cd backend/PatRegAPI


Run the API:


dotnet run


API will start on:


https://localhost:7065


---

## Frontend

Navigate to frontend folder:


cd frontend/patregui


Install dependencies:


npm install


Start Angular server:


ng serve


Application runs at:


http://localhost:4200


---

# Example Workflow

Receptionist registers a patient.

Doctor updates kidney profile and records lab results.

Doctor creates and fills clinical assessment forms.

Insurance information is added for billing.

Dashboard displays analytics like CKD stage distribution.

---

# Future Improvements

CKD risk prediction using machine learning.

Integration with external lab systems.

Patient portal for self-monitoring.

FHIR / HL7 healthcare interoperability.

---

# License

This project is developed for educational and training purposes.