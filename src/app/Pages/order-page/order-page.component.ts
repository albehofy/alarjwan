import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuService } from '../../Services/menu.service';
import { Router, RouterLink } from '@angular/router';
import { HeaderComponent } from "../../Components/header/header.component";

interface ContactDetails {
  id: string;
  name: string;
  address: string;
  additionalInfo: string;
  phoneNumber: string;
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
  quantity?: number;
}

interface PackageItem {
  id: number;
  categoryId: number;
  name: string;
  count: number;
  price: number
}

interface Package {
  id: number;
  name: number;
  price:number;
  items: PackageItem[];
}

@Component({
  selector: 'app-order-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HeaderComponent],
  templateUrl: './order-page.component.html',
})
export class OrderPageComponent implements OnInit {
  contactDetails: ContactDetails = {
    id: '0',
    name: '',
    address: '',
    additionalInfo: '',
    phoneNumber: '',
  };

  // Validation properties
  formErrors = {
    name: '',
    phoneNumber: '',
    address: ''
  };

  isSubmitting = false;
  formSubmitted = false;
  
  items: MenuItem[] = [];
  menuItems: MenuItem[] = [];
  packages: Package[] = [];

  ngOnInit(): void {
    this.loadCartData();
  }

  constructor(private menuServ: MenuService, private _routerServ: Router) { }

  private loadCartData(): void {
    try {
      // Load menu items from cart
      const savedMenu = localStorage.getItem('cartItems');
      this.menuItems = savedMenu ? JSON.parse(savedMenu) : [];
      
      // Load cart items
      const savedItems = localStorage.getItem('cartItems');
      this.items = savedItems ? JSON.parse(savedItems) : [];
      
      // Load packages
      const savedPackages = localStorage.getItem('package');
      this.packages = savedPackages ? JSON.parse(savedPackages) : [];
      
      // Log for debugging
      console.log('Loaded cart items:', this.items);
      console.log('Loaded packages:', this.packages);
    } catch (error) {
      console.error('Error loading cart data:', error);
      // Clear corrupted data
      localStorage.removeItem('cartItems');
      localStorage.removeItem('package');
      this.items = [];
      this.packages = [];
    }
  }

  /**
   * Validate Saudi Arabia phone number
   * Accepts formats: 966XXXXXXXXX, 05XXXXXXXX, 5XXXXXXXX
   */
  // validateSaudiPhoneNumber(phone: string): boolean {
  //   if (!phone || phone.trim() === '') {
  //     return false;
  //   }
    
  //   // Remove all non-digit characters including spaces
  //   const cleaned = phone.replace(/\s+/g, '').replace(/\D/g, '');
    
    
  //   if (cleaned.length === 0) {
  //     return false;
  //   }
    
  //   // Check different Saudi phone number formats
  //   if (cleaned.startsWith('966')) {
  //     // International format: 966 followed by 9 digits (total 12 digits)
  //     // Actually 966 (3) + 9 digits = 12 total
  //     return cleaned.length === 12 && /^966[0-9]{9}$/.test(cleaned);
  //   }
    
  //   if (cleaned.startsWith('05')) {
  //     // Local format: 05 followed by 8 digits
  //     return cleaned.length === 10 && /^05[0-9]{8}$/.test(cleaned);
  //   }
    
  //   if (cleaned.startsWith('5')) {
  //     // Short format: 5 followed by 8 digits
  //     return cleaned.length === 9 && /^5[0-9]{8}$/.test(cleaned);
  //   }
    
  //   return false;
  // }

  validateSaudiPhoneNumber(phone: string): string | null {
  // remove all non-digits
  let cleaned = phone.replace(/\D/g, '');

  // Remove leading 00 and replace with +
  if (cleaned.startsWith('00966')) {
    cleaned = cleaned.replace(/^00966/, '966');
  }

  // +966 case (after removing non-digits, + disappears → starts with 966)
  if (cleaned.startsWith('966')) {
    cleaned = cleaned.replace(/^966/, '');
  }

  // Local case: starts with 05XXXXXXXX
  if (cleaned.startsWith('05')) {
    cleaned = cleaned.substring(1); // remove leading 0 → 5XXXXXXXX
  }

  // 5XXXXXXXX case (8 digits + starting with 5)
  if (!cleaned.startsWith('5')) {
    return null; // not a KSA mobile number
  }

  // must be 9 digits starting with 5
  if (cleaned.length !== 9) {
    return null;
  }

  // return normalized format
  return `966${cleaned}`;
}

  /**
   * Format phone number to display format: 966 11 507 8090
   */
  formatPhoneNumber(phone: string): string {
    if (!phone) return '';
    
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.startsWith('966') && cleaned.length === 12) {
      // Format: 966 XX XXX XXXX
      const match = cleaned.match(/^(\d{3})(\d{2})(\d{3})(\d{4})$/);
      if (match) {
        return `${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
      }
    }
    
    if (cleaned.startsWith('05') && cleaned.length === 10) {
      // Convert to international format first
      const nationalPart = cleaned.substring(1); // Remove leading 0
      const international = `966${nationalPart}`;
      const match = international.match(/^(\d{3})(\d{1})(\d{4})(\d{4})$/);
      if (match) {
        return `${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
      }
    }
    
    if (cleaned.startsWith('5') && cleaned.length === 9) {
      // Already in national format without leading 0
      const international = `966${cleaned}`;
      const match = international.match(/^(\d{3})(\d{1})(\d{4})(\d{4})$/);
      if (match) {
        return `${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
      }
    }
    
    // Return original if can't format
    return phone;
  }

  /**
   * Validate all form fields
   */
  validateForm(): boolean {
    let isValid = true;
    
    // Reset error messages
    this.formErrors = {
      name: '',
      phoneNumber: '',
      address: ''
    };

    // Validate name
    const name = this.contactDetails.name?.trim();
    if (!name || name.length < 2) {
      this.formErrors.name = 'الاسم مطلوب ويجب أن يكون على الأقل حرفين';
      isValid = false;
    } else if (name.length > 100) {
      this.formErrors.name = 'الاسم يجب أن لا يتجاوز 100 حرف';
      isValid = false;
    }

    // Validate phone number
    const phone = this.contactDetails.phoneNumber?.trim();
    if (!phone || phone === '') {
      this.formErrors.phoneNumber = 'رقم الهاتف مطلوب';
      isValid = false;
    } else if (!this.validateSaudiPhoneNumber(phone)) {
      this.formErrors.phoneNumber = 'رقم الهاتف غير صالح. يجب أن يكون رقم سعودي 0501234567)';
      isValid = false;
    }

    // Validate address
    const address = this.contactDetails.address?.trim();
    if (!address || address.length < 5) {
      this.formErrors.address = 'العنوان مطلوب ويجب أن يكون على الأقل 5 أحرف';
      isValid = false;
    } else if (address.length > 500) {
      this.formErrors.address = 'العنوان يجب أن لا يتجاوز 500 حرف';
      isValid = false;
    }

    return isValid;
  }

  getItemName(menuItemId: number): string {
    const item = this.menuItems.find(m => m.id === menuItemId);
    return item ? item.name : 'عنصر غير معروف';
  }

  getItemPrice(menuItemId: number): number {
    const item = this.menuItems.find(m => m.id === menuItemId);
    return item ? item.price : 0;
  }

  /**
   * Calculate total order amount
   */
  get total(): number {
    let total = 0;
    
    // Calculate menu items total
    const menuTotal = this.items.reduce((sum, item) => {
      const quantity = item.quantity || 1;
      return sum + (item.price * quantity);
    }, 0);
    
    // Calculate packages total
    const packageTotal = this.packages.reduce((sum, pkg) => {
      return sum + (typeof pkg.price === 'number' ? pkg.price : 0);
    }, 0);
    
    return menuTotal + packageTotal;
  }

  /**
   * Handle phone number input with auto-formatting
   */
  onPhoneNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.trim();
    
    // Remove all non-digit characters
    let digits = value.replace(/\D/g, '');
    
    // Limit length
    if (digits.length > 12) {
      digits = digits.substring(0, 12);
    }
    
    // Apply formatting based on input
    let formattedValue = digits;
    
    if (digits.startsWith('966')) {
      // Format as: 966 XX XXX XXXX
      if (digits.length > 3) formattedValue = digits.substring(0, 3) + ' ' + digits.substring(3);
      if (digits.length > 5) formattedValue = formattedValue.substring(0, 6) + ' ' + formattedValue.substring(6);
      if (digits.length > 8) formattedValue = formattedValue.substring(0, 10) + ' ' + formattedValue.substring(10);
    } else if (digits.startsWith('05')) {
      // Format as: 05X XXX XXXX
      if (digits.length > 2) formattedValue = digits.substring(0, 2) + ' ' + digits.substring(2);
      if (digits.length > 5) formattedValue = formattedValue.substring(0, 6) + ' ' + formattedValue.substring(6);
      if (digits.length > 8) formattedValue = formattedValue.substring(0, 10) + ' ' + formattedValue.substring(10);
    } else if (digits.startsWith('5')) {
      // Format as: 5X XXX XXXX
      if (digits.length > 1) formattedValue = digits.substring(0, 1) + ' ' + digits.substring(1);
      if (digits.length > 4) formattedValue = formattedValue.substring(0, 5) + ' ' + formattedValue.substring(5);
      if (digits.length > 7) formattedValue = formattedValue.substring(0, 9) + ' ' + formattedValue.substring(9);
    }
    
    // Update the model and input value
    this.contactDetails.phoneNumber = formattedValue;
  }

  /**
   * Handle phone number blur for final formatting
   */
  onPhoneNumberBlur(): void {
    if (this.contactDetails.phoneNumber) {
      const formatted = this.formatPhoneNumber(this.contactDetails.phoneNumber);
      this.contactDetails.phoneNumber = formatted;
    }
  }

  /**
   * Check if cart is empty
   */
  get isCartEmpty(): boolean {
    return (this.items.length === 0 && this.packages.length === 0);
  }

  /**
   * Submit order to server
   */
  submitOrder(): void {
    this.formSubmitted = true;
    
    // Check if cart is empty
    if (this.isCartEmpty) {
      alert('سلة المشتريات فارغة. برجاء إضافة منتجات قبل تأكيد الطلب');
      this._routerServ.navigate(['/menu']);
      return;
    }
    
    // Validate form
    if (!this.validateForm()) {
      // Scroll to first error
      setTimeout(() => {
        const firstErrorElement = document.querySelector('.border-red-500');
        if (firstErrorElement) {
          firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      return;
    }
    
    this.isSubmitting = true;
    
    // Format phone number before sending
    const formattedContactDetails = {
      ...this.contactDetails,
      phoneNumber: this.formatPhoneNumber(this.contactDetails.phoneNumber)
    };

    console.log('Submitting order with details:', {
      contactDetails: formattedContactDetails,
      items: this.items,
      packages: this.packages,
      total: this.total
    });

    // Submit menu items if available
    if (this.items.length > 0) {
      const menuItemsPayload = this.items.map((item: any) => ({
        menuItemId: item.id,
        quantity: item.quantity || 1
      }));

      this.menuServ.requestOrder({ 
        contactDetails: formattedContactDetails, 
        items: menuItemsPayload 
      }).subscribe({
        next: (res) => {
          this.handleOrderSuccess(res);
        },
        error: (err) => {
          this.handleOrderError(err);
        }
      });
    }
    
    // Submit packages if available
    if (this.packages.length > 0) {
      const packagesPayload = this.packages.map((pkg: any) => ({
        packageId: pkg.id,
        selectedAddonIds: pkg.items.map((addon: any) => ({
          addonId: addon.id,
          count: addon.count
        }))
      }));

      this.menuServ.requestPackge({ 
        contactDetails: formattedContactDetails, 
        Packages: packagesPayload 
      }).subscribe({
        next: (res) => {
          this.handleOrderSuccess(res);
        },
        error: (err) => {
          this.handleOrderError(err);
        }
      });
    }
    
    // If neither items nor packages, show error
    if (this.items.length === 0 && this.packages.length === 0) {
      this.handleOrderError(new Error('لا توجد عناصر في الطلب'));
    }
  }

  /**
   * Handle successful order submission
   */
  private handleOrderSuccess(response: any): void {
    console.log('Order submitted successfully:', response);
    
    // Clear cart data
    localStorage.removeItem('cartItems');
    localStorage.removeItem('package');
    
    // Reset form
    this.items = [];
    this.packages = [];
    this.contactDetails = {
      id: '0',
      name: '',
      address: '',
      additionalInfo: '',
      phoneNumber: '',
    };
    this.formSubmitted = false;
    this.isSubmitting = false;
    
    // Show success message and redirect
    alert('تم إرسال الطلب بنجاح! سنتصل بك قريباً لتأكيد التفاصيل.');
    this._routerServ.navigate(['/']);
  }

  /**
   * Handle order submission error
   */
  private handleOrderError(error: any): void {
    console.error('Order submission error:', error);
    this.isSubmitting = false;
    
    let errorMessage = 'حدث خطأ أثناء إرسال الطلب. برجاء المحاولة مرة أخرى';
    
    if (error.status === 0) {
      errorMessage = 'لا يمكن الاتصال بالخادم. برجاء التحقق من اتصال الإنترنت';
    } else if (error.status === 400) {
      errorMessage = 'بيانات غير صالحة. برجاء التحقق من البيانات المدخلة';
    } else if (error.status === 500) {
      errorMessage = 'حدث خطأ في الخادم. برجاء المحاولة لاحقاً';
    }
    
    alert(errorMessage);
  }

  /**
   * Clear form and cart
   */
  clearForm(): void {
    if (confirm('هل أنت متأكد من إلغاء الطلب؟ سيتم حذف جميع العناصر من السلة.')) {
      this.items = [];
      this.packages = [];
      this.contactDetails = {
        id: '0',
        name: '',
        address: '',
        additionalInfo: '',
        phoneNumber: '',
      };
      this.formSubmitted = false;
      localStorage.removeItem('cartItems');
      localStorage.removeItem('package');
      this._routerServ.navigate(['/menu']);
    }
  }

  /**
   * Continue shopping
   */
  continueShopping(): void {
    this._routerServ.navigate(['/menu']);
  }
}