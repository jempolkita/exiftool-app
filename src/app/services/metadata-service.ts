import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MetadataService {
  window = window as any;

  constructor(private http: HttpClient) {}
  
  // transferMetadata(source: string, target: string): Promise<DataView[]> {
  //   return this.window.electronAPI.transferMetadata(source, target);
  // }

  // pickFolder(): Promise<string | null> {
  //   return this.window.electronAPI.pickFolder();
  // }

  // confirmOverwrite(sourceExt: string, targetExt: string): Promise<boolean> {
  //   return this.window.electronAPI.confirmOverwrite(sourceExt, targetExt);
  // }

  
  getSupportedTags() {
    return this.http.get<{ video: string[]; image: string[]; audio: string[] }>(
      'json/supported-tags.json'
    );
  }

}


