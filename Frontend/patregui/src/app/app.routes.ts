import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DashboardPage } from './features/dashboard/dashboard.page';
import { PatientListPage } from './features/patients/patient-list.page';
import { RegisterPatientPage } from './features/patients/register-patient/register-patient.page';
import { PatientDetailPage } from './features/patients/patient-detail/patient-detail.page';
import { AssessmentEnginePage } from './features/clinical-assessments/assessment-engine/assessment-engine.page';
import { TemplateListPage } from './features/admin/templates/template-list/template-list.page';
import { TemplateDetailPage } from './features/admin/templates/template-detail/template-detail.page';
import { UserListPage } from './features/admin/users/user-list/user-list.page';
import { CreateUserPage } from './features/admin/users/create-user/create-user.page';
import { LoginPage } from './features/auth/login.page';
import { LandingPage } from './public/landing/landing.page';
import { AboutPage } from './public/about/about.page';
import { JoinUsPage } from './public/join-us/join-us.page';
import { ForgotPasswordPage } from './public/forgot-password/forgot-password.page';
import { ResetPasswordPage } from './public/reset-password/reset-password.page';
import { AdminApplicationsPage } from './features/admin/applications/applications.page';
import { ChatComponent } from './features/chat/chat.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AppRoles } from './core/constants/app-roles';

export const routes: Routes = [
  // Public routes (no authentication required)
  {
    path: '',
    component: LandingPage
  },
  {
    path: 'about',
    component: AboutPage
  },
  {
    path: 'join-us',
    component: JoinUsPage
  },
  {
    path: 'login',
    component: LoginPage
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordPage
  },
  {
    path: 'reset-password',
    component: ResetPasswordPage
  },
  // Authenticated routes (protected by authGuard)
  {
    path: 'app',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardPage },
      { path: '', redirectTo: 'patients', pathMatch: 'full' },
      { 
        path: 'admin/applications', 
        component: AdminApplicationsPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin] }
      },
      { 
        path: 'admin/users', 
        component: UserListPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin] }
      },
      { 
        path: 'admin/users/create', 
        component: CreateUserPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin] }
      },
      { 
        path: 'admin/templates/:id', 
        component: TemplateDetailPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin] }
      },
      { 
        path: 'admin/templates', 
        component: TemplateListPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin] }
      },
      { 
        path: 'clinical-assessments/:id', 
        component: AssessmentEnginePage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Doctor, AppRoles.Nurse] }
      },
      { 
        path: 'patients/register', 
        component: RegisterPatientPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Receptionist] }
      },
      { 
        path: 'patients/update/:id', 
        component: RegisterPatientPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Doctor] }
      },
      { 
        path: 'patients/:id', 
        component: PatientDetailPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Doctor, AppRoles.Nurse] }
      },
      { 
        path: 'patients', 
        component: PatientListPage,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Doctor, AppRoles.Nurse, AppRoles.Receptionist] }
      },
      { 
        path: 'chat', 
        component: ChatComponent,
        canActivate: [roleGuard],
        data: { roles: [AppRoles.Admin, AppRoles.Doctor, AppRoles.Nurse] }
      }
    ]
  }
];
