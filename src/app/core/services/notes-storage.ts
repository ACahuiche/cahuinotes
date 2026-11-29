import { Injectable } from '@angular/core';
import { NotesData } from '../models/notes-data.model';

@Injectable({
  providedIn: 'root',
})
export class NotesStorage {
  private readonly STORAGE_KEY = 'cosank-notes-data';

  private readonly INITIAL_DATA: NotesData = {
    version: 1,
    notes: [],
    folders: [],
  };

  loadData(): NotesData {
    const storedData = localStorage.getItem(this.STORAGE_KEY);

    if (!storedData) {
      return this.getInitialData();
    }

    try {
      const parsedData: NotesData = JSON.parse(storedData);
      return parsedData;
    } catch (error) {
      console.error('Error loading notes data:', error);
      return this.getInitialData();
    }
  }

  saveData(data: NotesData): void {
    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(data)
    );
  }

  private getInitialData(): NotesData {
    return structuredClone(this.INITIAL_DATA);
  }
  
}
