import { Component, computed, signal } from '@angular/core';
import { NotesSidebar } from '../../components/notes-sidebar/notes-sidebar';
import { NoteEditor } from '../../components/note-editor/note-editor';

import { Note } from '../../../../core/models/note.model';
import { NoteFolder } from '../../../../core/models/note-folder.model';
import { NotesStorage } from '../../../../core/services/notes-storage';

@Component({
  selector: 'app-notes-page',
  imports: [NotesSidebar, NoteEditor],
  templateUrl: './notes-page.html',
  styleUrl: './notes-page.css',
})
export class NotesPage {
  private readonly storageService: NotesStorage;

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

    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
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

    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
  }

  deleteNote(): void {
    const noteId = this.selectedNoteId();

    if (!noteId) {
      return;
    }

    this.notes.update(notes =>
      notes.filter(note => note.id !== noteId)
    );

    this.selectedNoteId.set(
      this.notes().at(-1)?.id ?? null
    );

    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
  }

  saveCurrentNote(): void {
    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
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

    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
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

    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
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
  
    this.storageService.saveData({
      version: 1,
      notes: this.notes(),
      folders: this.folders(),
    });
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
}