import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  @Input() outOfHome = false;
  @Output() scrollToSection = new EventEmitter<string>();

  toggleNavbar() {
    const navbar = document.querySelector('.navbar');
    navbar?.classList.toggle('active');
  }

  scroll(id: string) {
    this.scrollToSection.emit(id);
  }
}
