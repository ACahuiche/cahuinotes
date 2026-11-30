import { Component, input, output } from '@angular/core';
import { Note } from '../../../../core/models/note.model';
import { NoteFolder } from '../../../../core/models/note-folder.model';

@Component({
  selector: 'app-notes-sidebar',
  imports: [],
  templateUrl: './notes-sidebar.html',
  styleUrl: './notes-sidebar.css',
})
export class NotesSidebar {
  notes = input<Note[]>([]);
  folders = input<NoteFolder[]>([]);

  selectedNoteId = input<string | null>(null);
  selectedFolderId = input<string | null>(null);

  selectedView = input<'all' | 'unfiled'>('all');

  newNoteRequested = output<void>();
  folderCreateRequested = output<void>();
  noteSelected = output<string>();

  viewSelected = output<'all' | 'unfiled'>();
  folderSelected = output<string>();
}
