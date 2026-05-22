import { Component, OnInit, OnDestroy, inject, Output, EventEmitter, Input } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import * as AOS from 'aos';
import { RouterLink } from '@angular/router';
import { HomeComponentService } from '../../Services/home.service';

interface backgroundInterface {
  name: string,
  src: string
}
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  imports: [RouterLink],
})
export class HeaderComponent implements OnInit, OnDestroy {
  header = '';
  description = '';
  title = '';
  hasSubscription = false;

  images: Array<backgroundInterface> = [
  ];

  image = this.images[0];
  // previousImage = this.images[0];
  fade = false;

  subscription!: Subscription;
  index = 0;
  @Input() outOfHome: boolean = false;


  private homeService = inject(HomeComponentService)

  ngOnInit() {
    this.getHomeData();
    AOS.init({
      // Global settings:
      disable: false,
      startEvent: 'DOMContentLoaded',
      initClassName: 'aos-init',
      animatedClassName: 'aos-animate',
      useClassNames: false,
      disableMutationObserver: false,
      debounceDelay: 50,
      throttleDelay: 99,

      // Element settings:
      offset: 120,
      delay: 0,
      duration: 400,
      easing: 'ease',
      once: false,
      mirror: false,

      // Anchor placement:
      anchorPlacement: 'top-bottom',
    });
  }
  sliderArray: any = []
  getHomeData(): void {
    this.homeService.getHomeData().subscribe({
      next: (res) => {
        this.header = res.header;
        this.description = res.description;
        this.title = res.title;

        this.images = (res.images || []).map((img: any) => ({
          name: 'image for slider',
          src: img
        }));

        if (!this.images.length) return;

        // initialize
        this.index = 0;
        this.image = this.images[0];
        // this.previousImage = this.images[0];
        this.fade = false;
        
        // clear previous interval
        this.subscription?.unsubscribe();
        
        // start auto-scroll only if more than 1 image
        if (this.images.length === 1) return;
        this.sliderArray[0] = this.images[0]
        setInterval(() => {
          this.sliderArray[0] = this.images[++this.index % this.images.length]
        }, 4000);
        // change image every 1 second (adjustable)
        // this.subscription = interval(4000).subscribe(() => {
        //   // set previous for fade effect
        //   // this.previousImage = JSON.parse(JSON.stringify(this.image));

        //   // move to next image
        //   this.index = (this.index + 1) % this.images.length;
        //   this.image = this.images[this.index];

        //   // toggle fade for CSS
        //   this.fade = !this.fade;
        // });
      }
    });
  }






  ngOnDestroy() {
    if (this.hasSubscription) {
      this.subscription.unsubscribe();
    }
  }

  toggleNavbar() {
    const navbar = document.querySelector('.navbar');
    navbar?.classList.toggle('active');
  }

  @Output() scrollToSection = new EventEmitter<string>();

  scroll(sectionId: string) {
    this.scrollToSection.emit(sectionId);
  }
}
