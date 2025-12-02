import { Component, OnInit } from '@angular/core';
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
    this.loadpackageData();
  }

  loadpackageData(): void {
    this.packageId = Number(this.route.snapshot.paramMap.get('id'));
    this.subscriptionService.getPackageById(this.packageId).subscribe({
      next: (data) => {
        this.packageData = data;
        console.log('packageData', this.packageData);
        this.subscriptionName = this.packageData.name;
        this.numberOfPersons = this.packageData.persons;
        this.totalPrice = this.packageData.price;
        this.packageData.sections.forEach((section: any) => {
          section.addons = section.addons.map((addon: any) => ({
            ...addon,
            count: 0,
            disabled: false,
          }));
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
    document.body.style.overflow = 'hidden';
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
    document.body.style.overflow = 'auto';
  }
  
  // Quantity control methods for modal
  increaseCountInModal(): void {
    if (!this.selectedItem || !this.selectedItemCategory) return;
    
    const section = this.selectedItemCategory;
    const actualItem = section.addons?.find((a: any) => a.id === this.selectedItem?.id);
    
    if (actualItem && !actualItem.disabled && !this.isCategoryLimitReached()) {
      // Use the existing increaseCount method
      this.increaseCount(section, actualItem);
      // Update the modal item count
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
      // Use the existing decreaseCount method
      this.decreaseCount(section, actualItem);
      // Update the modal item count
      if (this.selectedItem) {
        this.selectedItem.count = actualItem.count;
      }
    }
  }
  
  saveItemChanges(): void {
    // Changes are already applied to the actual items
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

    const currentTotal = section.addons.reduce(
      (sum: number, it: any) => sum + it.count,
      0
    );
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
    const totalInCategory = section.addons.reduce(
      (sum: number, item: any) => sum + item.count,
      0
    );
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
    console.log('Toggling cart visibility');
    this.showCart = !this.showCart;
    document.body.style.overflow = this.showCart ? 'hidden' : 'auto';
  }

  getItemImage(itemId: string): string {
    let image = '';
    this.packageData.sections.forEach((section: any) => {
      const item = section.addons.find((a: any) => a.id === itemId);
      if (item) {
        image = item.image;
      }
    });
    return image;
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

  isAllCategoriesComplete(): boolean {
    return this.packageData.sections.every((section: any) => {
      const totalSelected = section.addons.reduce(
        (sum: number, item: any) => sum + item.count,
        0
      );
      return totalSelected === section.limit;
    });
  }

  confirmOrder(): void {
    if (this.selectedItems.length === 0) {
      alert('يرجى اختيار الأصناف أولاً');
      return;
    }

    const packageData = {
      name: this.packageData?.price,
      id: this.packageId,
      items: this.selectedItems
    };

    let containPackage = JSON.parse(localStorage.getItem('package') || '[]') || [];

    if (!containPackage.some((p: any) => p.id === packageData.id)) {
      containPackage.push(packageData);
    }

    localStorage.setItem('package', JSON.stringify(containPackage));

    this.router.navigate(['/confirm-order']);
  }

  resetSelection(): void {
    this.packageData.sections.forEach((section: any) => {
      section.addons.forEach((item: any) => {
        item.count = 0;
        item.disabled = false;
      });
    });
    this.selectedItems = [];
    this.showCart = false;
  }
  
  handleImageError(event: any): void {
    event.target.src = 'assets/images/default-food.jpg';
  }
}