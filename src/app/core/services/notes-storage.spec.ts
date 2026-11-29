import { TestBed } from '@angular/core/testing';

import { NotesStorage } from './notes-storage';

describe('NotesStorage', () => {
  let service: NotesStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotesStorage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
