import { Component, input, output, signal } from '@angular/core';
import { Note } from '../../../../core/models/note.model';

@Component({
  selector: 'app-note-editor',
  imports: [],
  templateUrl: './note-editor.html',
  styleUrl: './note-editor.css',
})
export class NoteEditor {
  note = input<Note | null>(null);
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
