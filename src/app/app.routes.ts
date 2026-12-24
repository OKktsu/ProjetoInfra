import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HistoricoComponent } from './pages/historico/historico.component';
import { ItensComponent } from './pages/itens/itens.component';
import { LoginComponent } from './pages/login/login.component';
import { exigeLogin, soDeslogado } from './services/auth.guard';

export const routes: Routes = [
    {path: '', component: HomeComponent, canActivate: [exigeLogin]},
    {path: 'historico', component: HistoricoComponent, canActivate: [exigeLogin]},
    {path: 'itens', component: ItensComponent, canActivate: [exigeLogin]},
    {path: 'login', component: LoginComponent, canActivate: [soDeslogado]},
    {path: '**', redirectTo: ''},
];
