import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Note } from '../../../../core/models/note.model';
import { NoteFolder } from '../../../../core/models/note-folder.model';

@Component({
  selector: 'app-note-editor',
  imports: [FormsModule],
  templateUrl: './note-editor.html',
  styleUrl: './note-editor.css',
})
export class NoteEditor {
  note = input<Note | null>(null);
  folders = input<NoteFolder[]>([]);

  noteChange = output<Partial<Note>>();
  saveRequested = output<void>();
  deleteRequested = output<void>();
  closeRequested = output<void>();

  showDeleteConfirmation = signal(false);

  updateTitle(event: Event): void {
    const inputElement = event.target as HTMLInputElement;

    this.noteChange.emit({
      title: inputElement.value,
    });
  }

  updateContent(event: Event): void {
    const textareaElement = event.target as HTMLTextAreaElement;

    this.noteChange.emit({
      content: textareaElement.value,
    });
  }

  updateFolder(folderId: string): void {
    this.noteChange.emit({
      folderId: folderId || null,
    });
  }

  confirmDelete(): void {
    this.showDeleteConfirmation.set(true);
  }

  requestDelete(): void {
    this.showDeleteConfirmation.set(false);
    this.deleteRequested.emit();
  }

  cancelDelete(): void {
    this.showDeleteConfirmation.set(false);
  }
}