import { Component, input, output } from '@angular/core';
import { Note } from '../../../../core/models/note.model';

@Component({
  selector: 'app-notes-sidebar',
  imports: [],
  templateUrl: './notes-sidebar.html',
  styleUrl: './notes-sidebar.css',
})
export class NotesSidebar {
  notes = input<Note[]>([]);
  selectedNoteId = input<string | null>(null);

  newNoteRequested = output<void>();
  noteSelected = output<string>();
}
