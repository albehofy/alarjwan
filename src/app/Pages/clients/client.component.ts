import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../Services/customer.service';

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss',
})
export class ClientComponent {

  name = '';
  phone = '';
  address = '';
  imageFile!: File | null;

  isLoading = false;
  successMessage = '';
  errorMessage = '';
  saudiPhoneRegex = /^\+9665\d{8}$/;


  constructor(private customerService: CustomerService) { }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.imageFile = input.files[0];
    }
  }

  submit() {
    if (!this.name || !this.phone || !this.address || !this.imageFile) {
      this.errorMessage = 'من فضلك أدخل جميع البيانات المطلوبة';
      return;
    }

    if (!this.saudiPhoneRegex.test(this.phone)) {
      this.errorMessage = 'رقم الهاتف يجب أن يكون بصيغة +9665XXXXXXXX';
      return;
    }

    const formData = new FormData();
    formData.append('name', this.name);
    formData.append('Address', this.address);
    formData.append('file', this.imageFile);
    formData.append('phone', this.phone);

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.customerService.createCustomer(formData).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'تم إرسال البيانات بنجاح ✅';
        this.resetForm();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'حدث خطأ أثناء الإرسال ❌';
      }
    });
  }

  resetForm() {
    this.name = '';
    this.phone = '';
    this.address = '';
    this.imageFile = null;
  }
}
