import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModalModule, NgbPaginationModule, NgbNavModule, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { RolListaComponent } from './rol-lista/rol-lista.component';
import { RolComponent } from './rol/rol.component';

@NgModule({
  declarations: [RolListaComponent, RolComponent],
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule, 
    NgbModalModule,
    NgbPaginationModule,
    NgbNavModule,
    NgbDropdownModule,
    RouterModule.forChild([{ path: '', component: RolListaComponent }])
  ]
})
export class RolesModule {}
