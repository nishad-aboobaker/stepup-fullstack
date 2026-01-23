import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CheckoutPageComponent } from './checkout-page/checkout-page.component';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

const routes: Routes = [{ path: '', component: CheckoutPageComponent, canActivate: [AuthGuard] }];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
})
export class CheckoutRoutingModule { }
