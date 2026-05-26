import { Component, OnInit, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { MENU } from './menu';
import { MenuItem } from './menu.model';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {

  menu: any;
  toggle: any = true;
  menuItems: MenuItem[] = [];
  @ViewChild('sideMenu') sideMenu!: ElementRef;
  @Output() mobileMenuButtonClicked = new EventEmitter();

  constructor(private router: Router, public translate: TranslateService) {
    translate.setDefaultLang('en');
  }

  ngOnInit(): void {
    // Intentar cargar menú desde LocalStorage
    this.cargarMenuDinamico();

    this.router.events.subscribe((event) => {
      if (document.documentElement.getAttribute('data-layout') != "twocolumn") {
        if (event instanceof NavigationEnd) {
          this.initActiveMenu();
        }
      }
    });
  }

  private cargarMenuDinamico(): void {
    try {
      const opcionesRaw = localStorage.getItem('cw_opciones');
      if (opcionesRaw) {
        const opciones: any[] = JSON.parse(opcionesRaw);
        this.menuItems = this.mapearOpciones(opciones);
      } else {
        this.menuItems = MENU;
      }
    } catch (e) {
      console.error('Error cargando menú dinámico:', e);
      this.menuItems = MENU;
    }
  }

  private mapearOpciones(opciones: any[]): MenuItem[] {
    const items: MenuItem[] = [];
    const idOpciones = opciones.map(o => o.idOpcion);

    // 1. Grupos principales (idPadre = 0 o padre no existe en la lista -> huérfanos)
    const padres = opciones
      .filter(o => o.idPadre === 0 || !idOpciones.includes(o.idPadre))
      .sort((a, b) => a.orden - b.orden);

    padres.forEach(p => {
      const menuItem: MenuItem = {
        id: p.idOpcion,
        label: p.nombre,
        icon: this.getIcon(p.icono),
        link: this.getLink(p.controller),
        isCollapsed: true
      };

      // 2. Buscar hijos legítimos
      const hijos = opciones
        .filter(o => o.idPadre === p.idOpcion)
        .sort((a, b) => a.orden - b.orden);

      if (hijos.length > 0) {
        menuItem.subItems = hijos.map(h => ({
          id: h.idOpcion,
          label: h.nombre,
          link: this.getLink(h.controller),
          parentId: p.idOpcion,
          icon: this.getIcon(h.icono)
        }));
      }

      items.push(menuItem);
    });

    if (items.length > 0) {
      items.unshift({ label: 'MENÚ PRINCIPAL', isTitle: true });
    }

    return items;
  }
  private getLink(controller: string): string {
    if (!controller) return '';
    
    // Limpieza: 'PedidoController' -> 'pedido', 'Ticket' -> 'ticket'
    let path = controller.toLowerCase().replace('controller', '').trim();
    
    // Diccionario de mapeo exacto para coincidir con app-routing.module.ts
    const mappings: any = {
      'atencion': 'agenda',
      'agenda': 'agenda',
      'reporteventa': 'reportes',
      'reporte': 'reportes',
      'maestra': 'opciones',
      'configuracion': 'opciones',
      'plantilla': 'opciones',
      'opcion': 'opciones',
      'cliente': 'clientes',
      'vehiculo': 'vehiculos',
      'servicio': 'servicios',
      'pedido': 'pedidos',
      'promocion': 'promociones',
      'usuario': 'usuarios',
      'rol': 'roles',
      'ticket': 'tickets',
      'dashboard': 'dashboard'
    };

    const finalPath = mappings[path] || path;

    // Retorna la ruta absoluta para Angular
    return `/${finalPath}`;
  }

  private getIcon(icon: string): string {
    if (!icon) return 'ri-record-circle-line';
    
    const iconName = icon.trim().toLowerCase();
    
    // 1. Mapeo de compatibilidad extendido
    const compatibilityMap: any = {
      // FontAwesome -> RemixIcon
      'fa-chart-bar': 'ri-bar-chart-fill',
      'fa-shield-alt': 'ri-shield-keyhole-line',
      'fa-user-cog': 'ri-user-settings-line',
      'fa-car': 'ri-car-fill',
      'fa-clipboard-list': 'ri-clipboard-line',
      'fa-calendar-alt': 'ri-calendar-event-line',
      'fa-database': 'ri-database-2-line',
      'fa-sliders-h': 'ri-settings-5-line',
      'fa-file-alt': 'ri-file-text-line',
      'fa-sitemap': 'ri-node-tree',
      'fa-percent': 'ri-percent-line',
      'fa-wrench': 'ri-tools-line',
      'fa-tachometer-alt': 'ri-dashboard-2-line',
      'fa-file-invoice-dollar': 'ri-file-list-3-line',
      'fa-hand-sparkles': 'ri-hand-coin-line',
      'fa-shield-user-line': 'ri-shield-user-line',
      'fa-users': 'ri-group-line',
      'fa-tag': 'ri-price-tag-3-line',
      'fa-list': 'ri-list-check',
      'fa-cogs': 'ri-settings-3-line',
      // MDI -> MDI
      'mdi-': 'mdi ' + iconName,
      // BoxIcons -> BoxIcons
      'bx-': 'bx ' + iconName
    };

    // Revisar si es un mapeo directo
    if (compatibilityMap[iconName]) return compatibilityMap[iconName];

    // 2. Si ya trae clases completas, lo devolvemos tal cual
    if (iconName.includes(' ')) return iconName;
    
    // 3. Detección automática por prefijo
    if (iconName.startsWith('bx-')) return `bx ${iconName}`;
    if (iconName.startsWith('mdi-')) return `mdi ${iconName}`;
    if (iconName.startsWith('la-')) return `la ${iconName}`;
    if (iconName.startsWith('fa-')) return `fas ${iconName}`;
    if (iconName.startsWith('ri-')) return iconName;
    
    // 4. Por defecto usamos Remix Icon
    return `ri-${iconName}`;
  }


  /***
   * Activate droup down set
   */
  ngAfterViewInit() {
    setTimeout(() => {
      this.initActiveMenu();
    }, 0);
  }

  removeActivation(items: any) {
    items.forEach((item: any) => {
      item.classList.remove("active");
    });
  }

  toggleItem(item: any) {
    this.menuItems.forEach((menuItem: any) => {

      if (menuItem == item) {
        menuItem.isCollapsed = !menuItem.isCollapsed
      } else {
        menuItem.isCollapsed = true
      }
      if (menuItem.subItems) {
        menuItem.subItems.forEach((subItem: any) => {

          if (subItem == item) {
            menuItem.isCollapsed = !menuItem.isCollapsed
            subItem.isCollapsed = !subItem.isCollapsed
          } else {
            subItem.isCollapsed = true
          }
          if (subItem.subItems) {
            subItem.subItems.forEach((childitem: any) => {

              if (childitem == item) {
                childitem.isCollapsed = !childitem.isCollapsed
                subItem.isCollapsed = !subItem.isCollapsed
                menuItem.isCollapsed = !menuItem.isCollapsed
              } else {
                childitem.isCollapsed = true
              }
              if (childitem.subItems) {
                childitem.subItems.forEach((childrenitem: any) => {

                  if (childrenitem == item) {
                    childrenitem.isCollapsed = false
                    childitem.isCollapsed = false
                    subItem.isCollapsed = false
                    menuItem.isCollapsed = false
                  } else {
                    childrenitem.isCollapsed = true
                  }
                })
              }
            })
          }
        })
      }
    });
  }

  activateParentDropdown(item: any) {
    item.classList.add("active");
    let parentCollapseDiv = item.closest(".collapse.menu-dropdown");

    if (parentCollapseDiv) {
      // to set aria expand true remaining
      parentCollapseDiv.parentElement.children[0].classList.add("active");
      if (parentCollapseDiv.parentElement.closest(".collapse.menu-dropdown")) {
        parentCollapseDiv.parentElement.closest(".collapse").classList.add("show");
        if (parentCollapseDiv.parentElement.closest(".collapse").previousElementSibling)
          parentCollapseDiv.parentElement.closest(".collapse").previousElementSibling.classList.add("active");
        if (parentCollapseDiv.parentElement.closest(".collapse").previousElementSibling.closest(".collapse")) {
          parentCollapseDiv.parentElement.closest(".collapse").previousElementSibling.closest(".collapse").classList.add("show");
          parentCollapseDiv.parentElement.closest(".collapse").previousElementSibling.closest(".collapse").previousElementSibling.classList.add("active");
        }
      }
      return false;
    }
    return false;
  }

  updateActive(event: any) {
    const ul = document.getElementById("navbar-nav");
    if (ul) {
      const items = Array.from(ul.querySelectorAll("a.nav-link"));
      this.removeActivation(items);
    }
    this.activateParentDropdown(event.target);
  }

  initActiveMenu() {
    const pathName = window.location.pathname;

    const active = this.findMenuItem(pathName, this.menuItems)
    this.toggleItem(active)
    const ul = document.getElementById("navbar-nav");
    if (ul) {
      const items = Array.from(ul.querySelectorAll("a.nav-link"));
      let activeItems = items.filter((x: any) => x.classList.contains("active"));
      this.removeActivation(activeItems);

      let matchingMenuItem = items.find((x: any) => x.pathname === pathName);
      if (matchingMenuItem) {
        this.activateParentDropdown(matchingMenuItem);
      }
    }
  }

  private findMenuItem(pathname: string, menuItems: any[]): any {
    for (const menuItem of menuItems) {
      if (menuItem.link && menuItem.link === pathname) {
        return menuItem;
      }

      if (menuItem.subItems) {
        const foundItem = this.findMenuItem(pathname, menuItem.subItems);
        if (foundItem) {
          return foundItem;
        }
      }
    }

    return null;

  }
  /**
   * Returns true or false if given menu item has child or not
   * @param item menuItem
   */
  hasItems(item: MenuItem) {
    return item.subItems !== undefined ? item.subItems.length > 0 : false;
  }

  /**
   * Toggle the menu bar when having mobile screen
   */
  toggleMobileMenu(event: any) {
    var sidebarsize = document.documentElement.getAttribute("data-sidebar-size");
    if (sidebarsize == 'sm-hover-active') {
      document.documentElement.setAttribute("data-sidebar-size", 'sm-hover')
    } else {
      document.documentElement.setAttribute("data-sidebar-size", 'sm-hover-active')
    }
  }

  /**
   * SidebarHide modal
   * @param content modal content
   */
  SidebarHide() {
    document.body.classList.remove('vertical-sidebar-enable');
  }

}
