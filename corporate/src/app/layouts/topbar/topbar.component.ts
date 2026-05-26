import { Component, OnInit, EventEmitter, Output, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthenticationService } from '../../core/services/auth.service';
import { logout } from '../../store/Authentication/authentication.actions';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {

  @Output() mobileMenuButtonClicked = new EventEmitter();

  element: any;
  isDarkMode = false;
  usuario: any = null;

  constructor(
    @Inject(DOCUMENT) private document: any,
    private authService: AuthenticationService,
    private router: Router,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.element = document.documentElement;
    this.usuario = this.authService.getUsuario();
  }

  toggleMobileMenu(event: any) {
    document.querySelector('.hamburger-icon')?.classList.toggle('open');
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
  }

  fullscreen() {
    document.body.classList.toggle('fullscreen-enable');
    if (!document.fullscreenElement) {
      this.element.requestFullscreen?.();
    } else {
      this.document.exitFullscreen?.();
    }
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.setAttribute('data-bs-theme', this.isDarkMode ? 'dark' : 'light');
  }

  logout() {
    this.store.dispatch(logout());
  }

  windowScroll() {
    const topbar = document.getElementById('page-topbar');
    const backTop = document.getElementById('back-to-top') as HTMLElement | null;
    if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
      backTop && (backTop.style.display = 'block');
      topbar?.classList.add('topbar-shadow');
    } else {
      backTop && (backTop.style.display = 'none');
      topbar?.classList.remove('topbar-shadow');
    }
  }
}
