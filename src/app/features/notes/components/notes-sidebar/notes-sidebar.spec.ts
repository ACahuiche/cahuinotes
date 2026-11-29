import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotesSidebar } from './notes-sidebar';

describe('NotesSidebar', () => {
  let component: NotesSidebar;
  let fixture: ComponentFixture<NotesSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotesSidebar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotesSidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
