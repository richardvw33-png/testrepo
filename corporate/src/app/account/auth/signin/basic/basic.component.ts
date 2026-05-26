import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { login } from 'src/app/store/Authentication/authentication.actions';
import { AuthenticationState } from 'src/app/store/Authentication/authentication.reducer';

@Component({
  selector: 'app-basic',
  templateUrl: './basic.component.html',
  styleUrls: ['./basic.component.scss']
})
export class BasicComponent implements OnInit, OnDestroy {

  loginForm!: UntypedFormGroup;
  submitted     = false;
  loading       = false;
  error         = '';
  fieldTextType = false;
  year          = new Date().getFullYear();

  private destroy$ = new Subject<void>();

  constructor(
    private fb: UntypedFormBuilder,
    private store: Store<{ authentication: AuthenticationState }>,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (localStorage.getItem('cw_token')) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loginForm = this.fb.group({
      name:     ['', Validators.required],
      password: ['', Validators.required],
    });

    this.store.select(s => s.authentication).pipe(takeUntil(this.destroy$)).subscribe(auth => {
      this.loading = auth.loading;
      if (auth.error) this.error = auth.error;
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    if (this.loginForm.invalid) return;
    this.store.dispatch(login({
      email: this.f['name'].value,
      password: this.f['password'].value,
    }));
  }

  toggleFieldTextType(): void {
    this.fieldTextType = !this.fieldTextType;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
