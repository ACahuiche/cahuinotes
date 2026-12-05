
import { Component, computed, input, output, signal } from '@angular/core';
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
  
  sidebarPosition = input<'left' | 'right'>('left');
  positionToggleRequested = output<void>();

  selectedNoteId = input<string | null>(null);
  selectedFolderId = input<string | null>(null);

  selectedView = input<'all' | 'unfiled'>('all');

  sortedFolders = computed(() =>
    [...this.folders()].sort((a, b) =>
      a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    )
  );

  newNoteRequested = output<void>();
  folderCreateRequested = output<void>();
  folderRenameRequested = output<string>();
  folderDeleteRequested = output<string>();
  noteSelected = output<string>();

  viewSelected = output<'all' | 'unfiled'>();
  folderSelected = output<string>();

  openFolderMenuId = signal<string | null>(null);

  exportRequested = output<void>();
  importRequested = output<File>();

  toggleFolderMenu(folderId: string): void {
    this.openFolderMenuId.update(currentId =>
      currentId === folderId ? null : folderId
    );
  }

  closeFolderMenu(): void {
    this.openFolderMenuId.set(null);
  }

  onImportFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.importRequested.emit(file);
    }

    input.value = '';
  }
}
