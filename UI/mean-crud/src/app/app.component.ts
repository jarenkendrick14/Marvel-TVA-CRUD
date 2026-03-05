import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'stark-multiverse-log';
  readonly APIUrl="http://localhost:5038/api/variants/";// Ensure this matches your Node.js API

  variants: any = [];
  pruningIds: Set<string> = new Set();

  // Form State
  variantName: string = '';
  variantUniverse: string = '';
  variantNexus: string = '';
  variantThreat: string = 'Low';
  variantStatus: string = 'Under Surveillance';

  // Edit State
  isEditMode: boolean = false;
  editId: string = '';

  constructor(private http: HttpClient){}

  ngOnInit(){
    this.refreshVariants();
  }

  refreshVariants(){
    this.http.get(this.APIUrl+'GetVariants').subscribe((data: any)=>{
      this.variants = data;
    });
  }

  saveVariant(){
    const formData = new FormData();
    formData.append("name", this.variantName);
    formData.append("universe", this.variantUniverse);
    formData.append("nexusEvent", this.variantNexus);
    formData.append("threatLevel", this.variantThreat);
    formData.append("status", this.variantStatus);

    if (this.isEditMode) {
      formData.append("id", this.editId);
      this.http.put(this.APIUrl+'UpdateVariant', formData).subscribe(data => {
        this.resetForm();
        this.refreshVariants();
      });
    } else {
      this.http.post(this.APIUrl+'AddVariant', formData).subscribe(data => {
        this.resetForm();
        this.refreshVariants();
      });
    }
  }

  editVariant(v: any) {
    this.isEditMode = true;
    this.editId = v._id || v.id;
    this.variantName = v.name;
    this.variantUniverse = v.universe;
    this.variantNexus = v.nexusEvent;
    this.variantThreat = v.threatLevel;
    this.variantStatus = v.status;
  }

  // Stark Repulsor "Prune" Animation
  triggerPrune(id: string) {
    this.pruningIds.add(id);
    setTimeout(() => {
      this.deleteVariant(id);
    }, 1000); // Wait 1s for the intense animation
  }

  deleteVariant(id: string){
    this.http.delete(this.APIUrl+'DeleteVariant?id='+id).subscribe(data => {
      this.pruningIds.delete(id);
      this.refreshVariants();
    });
  }

  resetForm() {
    this.isEditMode = false;
    this.editId = '';
    this.variantName = '';
    this.variantUniverse = '';
    this.variantNexus = '';
    this.variantThreat = 'Low';
    this.variantStatus = 'Under Surveillance';
  }
}
