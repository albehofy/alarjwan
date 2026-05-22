import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private baseUrl = environment.apiBaseUrl + '/api/Customers'

  constructor(private http: HttpClient) {}

  createCustomer(formData: FormData): Observable<any> {
    return this.http.post(this.baseUrl, formData);
  }
}
