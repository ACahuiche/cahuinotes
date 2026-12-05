
import { Component, computed, signal } from '@angular/core';
import { NotesSidebar } from '../../components/notes-sidebar/notes-sidebar';
import { NoteEditor } from '../../components/note-editor/note-editor';

import { Note } from '../../../../core/models/note.model';
import { NoteFolder } from '../../../../core/models/note-folder.model';
import { NotesData } from '../../../../core/models/notes-data.model';
import { NotesStorage } from '../../../../core/services/notes-storage';

@Component({
  selector: 'app-notes-page',
  imports: [NotesSidebar, NoteEditor],
  templateUrl: './notes-page.html',
  styleUrl: './notes-page.css',
})
export class NotesPage {
  private readonly storageService: NotesStorage;
  private readonly SIDEBAR_POSITION_KEY = 'cahui-notes-sidebar-position';
  sidebarPosition = signal<'left' | 'right'>('left');

  notes = signal<Note[]>([]);
  folders = signal<NoteFolder[]>([]);

  selectedNoteId = signal<string | null>(null);
  selectedFolderId = signal<string | null>(null);
  selectedView = signal<'all' | 'unfiled'>('all');

  selectedNote = computed(() => {
    const noteId = this.selectedNoteId();

    if (!noteId) {
      return null;
    }

    return this.notes().find(note => note.id === noteId) ?? null;
  });

  filteredNotes = computed(() => {
    const notes = this.notes();
    const folderId = this.selectedFolderId();
    const view = this.selectedView();

    if (folderId !== null) {
      return notes.filter(note => note.folderId === folderId);
    }

    if (view === 'unfiled') {
      return notes.filter(note => note.folderId === null);
    }

    return notes;
  });

  constructor(storageService: NotesStorage) {
    this.storageService = storageService;

    const data = this.storageService.loadData();

    this.notes.set(data.notes);
    this.folders.set(data.folders);

    const savedPosition = localStorage.getItem(this.SIDEBAR_POSITION_KEY);

    if (savedPosition === 'right') {
      this.sidebarPosition.set('right');
    }
  }

  createNote(): void {
    const newNote: Note = {
      id: crypto.randomUUID(),
      folderId: this.selectedFolderId(),
      title: '',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.notes.update(notes => [...notes, newNote]);
    this.selectedNoteId.set(newNote.id);

    this.saveData();
  }

  selectNote(noteId: string): void {
    this.selectedNoteId.set(noteId);
  }

  updateNote(changes: Partial<Note>): void {
    const noteId = this.selectedNoteId();

    if (!noteId) {
      return;
    }

    this.notes.update(notes =>
      notes.map(note =>
        note.id === noteId
          ? {
            ...note,
            ...changes,
            updatedAt: new Date().toISOString(),
          }
          : note
      )
    );

    this.saveData();
  }

  deleteNote(): void {
    const noteId = this.selectedNoteId();

    if (!noteId) {
      return;
    }

    this.notes.update(notes =>
      notes.filter(note => note.id !== noteId)
    );

    this.selectedNoteId.set(this.notes().at(-1)?.id ?? null);

    this.saveData();
  }

  saveCurrentNote(): void {
    this.saveData();
  }

  closeNote(): void {
    this.selectedNoteId.set(null);
  }

  createFolder(): void {
    const folderName = prompt('Nombre de la carpeta:');

    if (!folderName?.trim()) {
      return;
    }

    const newFolder: NoteFolder = {
      id: crypto.randomUUID(),
      name: folderName.trim(),
      createdAt: new Date().toISOString(),
    };

    this.folders.update(folders => [...folders, newFolder]);

    this.saveData();
  }

  renameFolder(folderId: string): void {
    const folder = this.folders().find(folder => folder.id === folderId);

    if (!folder) {
      return;
    }

    const newName = prompt('Nuevo nombre de la carpeta:', folder.name);

    if (!newName?.trim()) {
      return;
    }

    this.folders.update(folders =>
      folders.map(currentFolder =>
        currentFolder.id === folderId
          ? { ...currentFolder, name: newName.trim() }
          : currentFolder
      )
    );

    this.saveData();
  }

  deleteFolder(folderId: string): void {
    const folder = this.folders().find(folder => folder.id === folderId);

    if (!folder) {
      return;
    }

    const confirmed = confirm(
      `¿Estás seguro de que deseas eliminar la carpeta "${folder.name}"?\n\nLas notas que contiene se conservarán en "Sin carpeta".`
    );

    if (!confirmed) {
      return;
    }

    this.folders.update(folders =>
      folders.filter(currentFolder => currentFolder.id !== folderId)
    );

    this.notes.update(notes =>
      notes.map(note =>
        note.folderId === folderId
          ? { ...note, folderId: null }
          : note
      )
    );

    if (this.selectedFolderId() === folderId) {
      this.selectedFolderId.set(null);
      this.selectedView.set('unfiled');
      this.selectedNoteId.set(null);
    }

    this.saveData();
  }

  selectView(view: 'all' | 'unfiled'): void {
    this.selectedView.set(view);
    this.selectedFolderId.set(null);
    this.selectedNoteId.set(null);
  }

  selectFolder(folderId: string): void {
    this.selectedFolderId.set(folderId);
    this.selectedView.set('all');
    this.selectedNoteId.set(null);
  }

  exportData(): void {
    const data: NotesData = {
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'cosank-notes-backup.json';
    link.click();

    URL.revokeObjectURL(url);
  }

  async importData(file: File): Promise<void> {
    try {
      const content = await file.text();
      const parsedData: unknown = JSON.parse(content);

      if (!this.isNotesData(parsedData)) {
        alert('El archivo JSON no tiene un formato válido de Cosank Notes.');
        return;
      }

      const confirmed = confirm(
        `Se importarán ${parsedData.notes.length} notas y ${parsedData.folders.length} carpetas.\n\nEsto reemplazará los datos actuales. ¿Deseas continuar?`
      );

      if (!confirmed) {
        return;
      }

      this.notes.set(parsedData.notes);
      this.folders.set(parsedData.folders);

      this.selectedNoteId.set(null);
      this.selectedFolderId.set(null);
      this.selectedView.set('all');

      this.saveData();

      alert('¡Tus notas y carpetas se importaron correctamente!');
    } catch {
      alert('No fue posible leer el archivo. Comprueba que sea un JSON válido.');
    }
  }

  private saveData(): void {
    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
  }

  private isNotesData(data: unknown): data is NotesData {
    if (typeof data !== 'object' || data === null) {
      return false;
    }

    const candidate = data as Record<string, unknown>;

    if (
      candidate['version'] !== 1 ||
      !Array.isArray(candidate['notes']) ||
      !Array.isArray(candidate['folders'])
    ) {
      return false;
    }

    const validNotes = candidate['notes'].every((note: unknown) => {
      if (typeof note !== 'object' || note === null) {
        return false;
      }

      const item = note as Record<string, unknown>;

      return (
        typeof item['id'] === 'string' &&
        (typeof item['folderId'] === 'string' || item['folderId'] === null) &&
        typeof item['title'] === 'string' &&
        typeof item['content'] === 'string' &&
        typeof item['createdAt'] === 'string' &&
        typeof item['updatedAt'] === 'string'
      );
    });

    const validFolders = candidate['folders'].every((folder: unknown) => {
      if (typeof folder !== 'object' || folder === null) {
        return false;
      }

      const item = folder as Record<string, unknown>;

      return (
        typeof item['id'] === 'string' &&
        typeof item['name'] === 'string' &&
        typeof item['createdAt'] === 'string'
      );
    });

    return validNotes && validFolders;
  }

  toggleSidebarPosition(): void {
    const newPosition = this.sidebarPosition() === 'left' ? 'right' : 'left';
  
    this.sidebarPosition.set(newPosition);
  
    localStorage.setItem(this.SIDEBAR_POSITION_KEY, newPosition);
  }
}
