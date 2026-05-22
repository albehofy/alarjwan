import { Component, OnInit, HostListener } from '@angular/core';
import * as AOS from 'aos';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SubscriptionService } from '../../Services/subscription.service';
import { HeaderComponent } from "../../Components/header/header.component";

interface MenuItem {
  id: string;
  recipeName: string;
  description: string;
  image: string;
  count: number;
  disabled?: boolean;
  limit:number;
}

interface Category {
  id: string;
  name: string;
  description: string;
  limit: number;
  items: MenuItem[];
  addons?: MenuItem[];
}

interface SelectedItem {
  id: string;
  categoryId: string;
  name: string;
  count: number;
  image?: string;
}

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent],
  templateUrl: './subscription.component.html',
  styleUrls: ['./subscription.component.scss'],
})
export class SubscriptionComponent implements OnInit {
  packageId!: number;
  packageData: any;
  subscriptionName: string = '';
  numberOfPersons: number = 0;
  totalPrice: number = 0;
  
  // Modal properties
  showItemModal: boolean = false;
  selectedItem: MenuItem | null = null;
  selectedItemCategory: Category | null = null;
  
  constructor(
    private route: ActivatedRoute,
    private subscriptionService: SubscriptionService,
    private router: Router
  ) { }

  categories: Category[] = [];
  selectedItems: SelectedItem[] = [];
  showCart: boolean = false;

  ngOnInit(): void {
    AOS.init({
      duration: 800,
      easing: 'ease-in-out',
      once: true,
    });
    this.loadPackageData();
  }

  // Prevent scrolling when modals are open
  // @HostListener('wheel', ['$event'])
  // onWheel(event: WheelEvent) {
  //   if (this.showItemModal || this.showCart) {
  //     event.preventDefault();
  //   }
  // }

  loadPackageData(): void {
    this.packageId = Number(this.route.snapshot.paramMap.get('id'));
    this.subscriptionService.getPackageById(this.packageId).subscribe({
      next: (data) => {
        this.packageData = data;
        console.log('packageData', this.packageData);
        this.subscriptionName = this.packageData.name;
        this.numberOfPersons = this.packageData.persons;
        this.totalPrice = this.packageData.price;

        
        // Initialize counts and disabled states
        this.packageData.sections.forEach((section: any) => {
          section.addons = section.addons.map((addon: any) => ({
            ...addon,
            count: 0,
            disabled: false,
            limit: addon.limit != null && addon.limit > 0 ?addon.limit : 2 
          }));
        });
        
        // Update initial limits
        this.packageData.sections.forEach((section: any) => {
          this.updateLimits(section);
        });
      },
      error: (error) => {
        console.error('Error fetching package data:', error);
      },
    });
  }

  // Item Modal Methods
  openItemModal(item: MenuItem, section: Category): void {
    if (item.disabled) return;
    
    this.selectedItem = { ...item };
    this.selectedItemCategory = section;
    this.showItemModal = true;
    
    // Prevent body scroll
    // document.body.style.overflow = 'hidden';
  }
  
  openItemModalFromCart(item: SelectedItem): void {
    const category = this.packageData?.sections?.find((s: any) => s.id === item.categoryId);
    if (category) {
      const actualItem = category.addons.find((a: any) => a.id === item.id);
      if (actualItem) {
        this.openItemModal(actualItem, category);
        this.toggleCart(); // Close cart when opening modal
      }
    }
  }
  
  closeItemModal(): void {
    this.showItemModal = false;
    this.selectedItem = null;
    this.selectedItemCategory = null;
    
    // Restore body scroll
    // document.body.style.overflow = 'auto';
  }
  
  // Quantity control methods for modal
  increaseCountInModal(): void {
    if (!this.selectedItem || !this.selectedItemCategory) return;
    
    const section = this.selectedItemCategory;
    const actualItem = section.addons?.find((a: any) => a.id === this.selectedItem?.id);
    
    if (actualItem && !actualItem.disabled && !this.isCategoryLimitReached()) {
      this.increaseCount(section, actualItem);
      if (this.selectedItem) {
        this.selectedItem.count = actualItem.count;
      }
    }
  }
  
  decreaseCountInModal(): void {
    if (!this.selectedItem || !this.selectedItemCategory || this.selectedItem.count === 0) return;
    
    const section = this.selectedItemCategory;
    const actualItem = section.addons?.find((a: any) => a.id === this.selectedItem?.id);
    
    if (actualItem && actualItem.count > 0) {
      this.decreaseCount(section, actualItem);
      if (this.selectedItem) {
        this.selectedItem.count = actualItem.count;
      }
    }
  }
  
  saveItemChanges(): void {
    this.closeItemModal();
  }
  
  isCategoryLimitReached(): boolean {
    if (!this.selectedItemCategory) return true;
    
    const currentCount = this.selectedItemCategory.addons?.reduce(
      (sum: number, item: any) => sum + item.count, 0
    ) || 0;
    
    return currentCount >= this.selectedItemCategory.limit;
  }

  // Original methods with updates
  increaseCount(section: any, item: MenuItem): void {
    if (item.disabled) return;

    const currentTotal = this.getCategorySelectedCount(section);
    if (currentTotal >= section.limit) {
      this.updateLimits(section);
      return;
    }

    item.count++;
    this.updateLimits(section);
    this.updateSelectedItems();
  }

  decreaseCount(section: any, item: MenuItem): void {
    if (item.count > 0) {
      item.count--;
      this.updateLimits(section);
      this.updateSelectedItems();
    }
  }

  updateLimits(section: any): void {
    const totalInCategory = this.getCategorySelectedCount(section);
    const limitReached = totalInCategory >= section.limit;

    section.addons.forEach((item: any) => {
      item.disabled = limitReached && item.count === 0;
    });
  }

  updateSelectedItems(): void {
    this.selectedItems = [];

    this.packageData.sections.forEach((section: any) => {
      section.addons.forEach((item: any) => {
        if (item.count > 0) {
          this.selectedItems.push({
            id: item.id,
            categoryId: section.id,
            name: item.recipeName,
            count: item.count,
            image: item.image
          });
        }
      });
    });
  }

  toggleCart(): void {
    this.showCart = !this.showCart;
    // document.body.style.overflow = this.showCart ? 'hidden' : 'auto';
  }

  getItemImage(itemId: string): string {
    let image = '';
    this.packageData?.sections?.forEach((section: any) => {
      const item = section.addons?.find((a: any) => a.id === itemId);
      if (item) {
        image = item.image;
      }
    });
    return image || 'assets/images/default-food.jpg';
  }

  removeFromCart(itemToRemove: SelectedItem): void {
    this.packageData.sections.forEach((section: any) => {
      if (section.id === itemToRemove.categoryId) {
        section.addons.forEach((item: any) => {
          if (item.id === itemToRemove.id) {
            item.count = 0;
          }
        });
        this.updateLimits(section);
      }
    });

    this.updateSelectedItems();
  }

  // Validation Methods
  isAllCategoriesComplete(): boolean {
    if (!this.packageData || !this.packageData.sections) return false;
    
    return this.packageData.sections.every((section: any) => {
      const totalSelected = this.getCategorySelectedCount(section);
      return totalSelected === section.limit;
    });
  }

  getCategorySelectedCount(section: any): number {
    if (!section || !section.addons) return 0;
    return section.addons.reduce((sum: number, item: any) => sum + item.count, 0);
  }

  getTotalSelectedCount(): number {
    if (!this.packageData || !this.packageData.sections) return 0;
    
    return this.packageData.sections.reduce((total: number, section: any) => {
      return total + this.getCategorySelectedCount(section);
    }, 0);
  }

  getTotalRequiredCount(): number {
    if (!this.packageData || !this.packageData.sections) return 0;
    
    return this.packageData.sections.reduce((total: number, section: any) => {
      return total + section.limit;
    }, 0);
  }

  getRemainingItemsCount(): number {
    return this.getTotalRequiredCount() - this.getTotalSelectedCount();
  }

  getSelectionProgress(): number {
    const totalRequired = this.getTotalRequiredCount();
    if (totalRequired === 0) return 0;
    
    const progress = (this.getTotalSelectedCount() / totalRequired) * 100;
    return Math.min(100, Math.round(progress));
  }

  getIncompleteCategoriesNames(): string {
    if (!this.packageData || !this.packageData.sections) return '';
    
    const incompleteCategories = this.packageData.sections.filter((section: any) => {
      return this.getCategorySelectedCount(section) < section.limit;
    });
    
    return incompleteCategories.map((section: any) => section.name).join('، ');
  }

  // Save package to localStorage (OLD VERSION METHOD)
  saveToLocalStorage(): void {
    const packageData = {
      name:this.packageData?.name,
      price: this.packageData?.price, // Important: uses price as name like old version
      id: this.packageId,
      items: this.selectedItems
    };

    // Get existing packages from localStorage
    let containPackage = JSON.parse(localStorage.getItem('package') || '[]') || [];

    // Check if this package already exists
    const existingIndex = containPackage.findIndex((p: any) => p.id === packageData.id);
    
    if (existingIndex !== -1) {
      // Update existing package
      containPackage[existingIndex] = packageData;
    } else {
      // Add new package
      containPackage.push(packageData);
    }

    // Save back to localStorage
    localStorage.setItem('package', JSON.stringify(containPackage));
  }

  // Get packages from localStorage
  getPackagesFromStorage(): any[] {
    const packagesString = localStorage.getItem('package');
    if (!packagesString) return [];
    
    try {
      return JSON.parse(packagesString) || [];
    } catch (error) {
      console.error('Error parsing packages from localStorage:', error);
      return [];
    }
  }

  confirmOrder(): void {
    // Validate all categories are complete
    if (!this.isAllCategoriesComplete()) {
      this.showCart = true;
      this.scrollToTop();
      
      // Show alert in Saudi dialect
      setTimeout(() => {
        alert('يا حبّي لازم تختار كل الأصناف المطلوبة قبل التأكيد! شيك على السلة واكمل الاختيار.');
      }, 300);
      return;
    }

    if (this.selectedItems.length === 0) {
      alert('يرجى اختيار الأصناف أولاً');
      return;
    }

    // Save to localStorage using OLD VERSION METHOD
    this.saveToLocalStorage();

    // Navigate to confirmation page
    this.router.navigate(['/confirm-order']);
  }

  resetSelection(): void {
    if (!this.packageData?.sections) return;
    
    this.packageData.sections.forEach((section: any) => {
      section.addons.forEach((item: any) => {
        item.count = 0;
        item.disabled = false;
      });
    });
    this.selectedItems = [];
    this.showCart = false;
    // document.body.style.overflow = 'auto';
  }
  
  handleImageError(event: any): void {
    event.target.src = 'assets/images/default-food.jpg';
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}