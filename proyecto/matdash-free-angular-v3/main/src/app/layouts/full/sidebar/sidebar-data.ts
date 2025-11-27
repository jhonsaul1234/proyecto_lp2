import { NavItem } from './nav-item/nav-item';

export const navItems: NavItem[] = [
  {
    navCap: 'Administración',
  },
  {
    displayName: 'Dashboard',
    iconName: 'solar:widget-add-line-duotone',
    route: '/admin/dashboard',
  },
  {
    displayName: 'Canchas',
    iconName: 'solar:volleyball-linear',
    route: '/admin/canchas',
  },
  {
    displayName: 'Reservas',
    iconName: 'solar:calendar-check-line-duotone',
    route: '/admin/reservas',
  },
  {
    displayName: 'Eventos',
    iconName: 'solar:calendar-add-line-duotone',
    route: '/admin/eventos',
  },
];
