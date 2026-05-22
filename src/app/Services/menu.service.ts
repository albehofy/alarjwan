import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MenuService {
  private apiBaseUrl = environment.apiUrl;
  private apiUrl = '/api/Menus';

  Menu:BehaviorSubject<any> = new BehaviorSubject([]);
  constructor(private http: HttpClient) {}

    // Fetch all menus data
    getAllMenuData(): Observable<any> {
      return this.http.get<any>(`${this.apiBaseUrl}${this.apiUrl}?page=1&limit=10`);
    }
    requestOrder(data:any): Observable<any> {
      return this.http.post<any>(`${this.apiBaseUrl}/api/Orders`,data);
    }

    requestPackge(data:any): Observable<any> {
      return this.http.post<any>(`${this.apiBaseUrl}/api/PaidPackages`,data);
    }
    // getAllMenuData(): Observable<any> {
    //   return this.http.get<any>(`${this.apiBaseUrl}${this.apiUrl}`);
    // }

    
    
}
