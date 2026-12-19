import * as noteService from '../services/noteService.js';

export async function getNote(req, res) {
  res.json({ data: await noteService.getNote(req.user._id, req.lesson._id) });
}

export async function listMyNotes(req, res) {
  const notes = await noteService.listNotes(req.user._id, req.locale);
  res.json({ data: notes, meta: { total: notes.length } });
}

export async function saveNote(req, res) {
  res.json({ data: await noteService.saveNote(req.user._id, req.lesson._id, req.body.text) });
}
