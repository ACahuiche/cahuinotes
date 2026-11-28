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

  selectedNote = computed(() => {

    const noteId = this.selectedNoteId();

    if (!noteId) {
      return null;
    }

    return this.notes().find(note => note.id === noteId) ?? null;
  });

  constructor(storageService: NotesStorage) {
    this.storageService = storageService;

    const data = this.storageService.loadData();

    this.notes.set(data.notes);
    this.folders.set(data.folders);
  }
}
