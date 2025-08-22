import React, { useState } from 'react';
import { Plus, X, Edit, Trash2, Search, BookOpen, Calendar, Tag, Archive, ArchiveRestore } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFinance, NoteItem } from '../contexts/FinanceContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

void [Calendar, Tag];

const NOTE_CATEGORIES = [
  'Budget Planning', 'Financial Goals', 'Expense Tracking', 'Income Ideas',  
  'Savings Tips', 'Investment Notes', 'Bill Reminders', 'General'
];

const CATEGORY_COLORS: Record<string, string> = {
  'Budget Planning': 'from-blue-400 to-blue-600',
  'Financial Goals': 'from-green-400 to-green-600',
  'Expense Tracking': 'from-red-400 to-red-600',
  'Income Ideas': 'from-yellow-400 to-yellow-600',
  'Savings Tips': 'from-purple-400 to-purple-600',
  'Investment Notes': 'from-indigo-400 to-indigo-600',
  'Bill Reminders': 'from-orange-400 to-orange-600',
  'General': 'from-gray-400 to-gray-600',
};
const stripHtml = (html: string) => html.replace(/<[^>]*>/g, ' ');

export default function Notes() {
  const { notes, addNote, updateNote, deleteNote, archiveNote, unarchiveNote, getFilteredData, getAvailableMonths } = useFinance();
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [showArchived, setShowArchived] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<NoteItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    tags: '',
  });

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      tags: '',
    });
    setEditingItem(null);
  };

  const handleEdit = (item: NoteItem) => {
    setFormData({
      title: item.title,
      content: item.content,
      category: item.category,
      date: item.date,
      tags: item.tags,
    });
    setEditingItem(item);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert('Please fill in title and content');
      return;
    }

    if (editingItem) {
      updateNote(editingItem.id, {
        title: formData.title,
        content: formData.content,
        category: formData.category || 'General',
        date: formData.date,
        tags: formData.tags,
      });
      alert('Note updated successfully!');
    } else {
      const newNote = {
        title: formData.title,
        content: formData.content,
        category: formData.category || 'General',
        date: formData.date,
        tags: formData.tags,
      };
      addNote(newNote);
      alert('Note added successfully!'); 
    }

    resetForm();
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this note?')) {
      deleteNote(id);
    }
  };

  const handleArchive = (id: string) => {
    archiveNote(id);
  };

  const handleUnarchive = (id: string) => {
    unarchiveNote(id);
  };

  const availableMonths = getAvailableMonths();
  
  const baseNotes = (selectedMonth 
    ? getFilteredData('notes', selectedMonth.split('-')[1], selectedMonth.split('-')[0])
    : notes
  );
  
  const filteredNotes = baseNotes.filter(note => {
    // Filter by archived status
    const matchesArchiveStatus = showArchived ? note.archived === true : note.archived !== true;
    
    const contentText = stripHtml(note.content || '');
    const matchesSearch = !searchTerm || 
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contentText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || note.category === selectedCategory;
    
    return matchesArchiveStatus && matchesSearch && matchesCategory;
  });
  
  const archivedCount = notes.filter(note => note.archived === true).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="p-6 pb-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {showArchived ? 'Archived Notes' : 'Budget Notes'}
            </h1>
            {archivedCount > 0 && !showArchived && (
              <p className="text-sm text-gray-600 mt-1">{archivedCount} archived notes</p>
            )}
          </div>
          <div className="flex gap-3">
            {archivedCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-4 rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl ${
                  showArchived 
                    ? 'bg-gradient-to-r from-gray-500 to-gray-600 text-white' 
                    : 'bg-white text-gray-600'
                }`}
                onClick={() => setShowArchived(!showArchived)}
              >
                {showArchived ? <ArchiveRestore size={24} /> : <Archive size={24} />}
              </motion.button>
            )}
            {!showArchived && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-4 rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl"
                onClick={() => {
                  resetForm();
                  setShowModal(true);
                }}
              >
                <Plus size={24} />
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Search and Filters */}
        <div className="space-y-4 mb-8">
          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative"
          >
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search notes.."
              className="w-full pl-12 pr-4 py-4 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </motion.div>

          {/* Month Filter */}
          {availableMonths.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20"
            >
              <label className="block text-sm font-bold text-gray-700 mb-2">Filter by Month</label>
              <select
                className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-white"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                <option value="">All Months</option>
                {availableMonths.map((month) => {
                  const [year, monthNum] = month.split('-');
                  const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  });
                  return (
                    <option key={month} value={month}>{monthName}</option>
                  );
                })}
              </select>
            </motion.div>
          )}

          {/* Category Filter */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20"
          >
            <label className="block text-sm font-bold text-gray-700 mb-2">Filter by Category</label>
            <select
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-white"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {NOTE_CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </motion.div>
        </div>

        {/* Compact Notes List */}
        <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white shadow-sm">
          <AnimatePresence>
            {filteredNotes.map((note, index) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 hover:bg-gray-50 transition"
              >
                {/* Left Section */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-1 rounded-md bg-gradient-to-r ${CATEGORY_COLORS[note.category]}`}>
                    <BookOpen className="text-white" size={14} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">{note.title}</h3>
                    <div className="flex gap-2 text-xs text-gray-500">
                      <span>{new Date(note.date).toLocaleDateString()}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] text-white bg-gradient-to-r ${CATEGORY_COLORS[note.category]}`}>
                        {note.category}
                      </span>
                    </div>
                    {(() => {
          const txt = stripHtml(note.content || '');
          const short = txt.length > 50 ? txt.slice(0, 50) + '…' : txt;
          return <p className="text-xs text-gray-500 truncate">{short}</p>;
        })()}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!showArchived && (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEdit(note)}
                        className="p-1 text-indigo-500 hover:bg-indigo-100 rounded"
                      >
                        <Edit size={14} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleArchive(note.id)}
                        className="p-1 text-gray-500 hover:bg-gray-100 rounded"
                      >
                        <Archive size={14} />
                      </motion.button>
                    </>
                  )}
                  {showArchived && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleUnarchive(note.id)}
                      className="p-1 text-green-500 hover:bg-green-100 rounded"
                    >
                      <ArchiveRestore size={14} />
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDelete(note.id)}
                    className="p-1 text-red-500 hover:bg-red-100 rounded"
                  >
                    <Trash2 size={14} />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredNotes.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-10 text-gray-500 text-sm"
            >
              {showArchived ? 'No archived notes found.' : 'No notes found.'}
            </motion.div>
          )}
        </div>

        {/* Add/Edit Note Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end justify-center z-50"
              onClick={() => setShowModal(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 500 }}
                className="bg-white w-full max-w-md rounded-t-3xl p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                      {editingItem ? 'Edit Note' : 'New Note'}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">Capture your budget thoughts</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <X size={24} />
                  </motion.button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Title *
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({...prev, title: e.target.value}))}
                      placeholder=""
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Category
                    </label>
                    <select
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({...prev, category: e.target.value}))}
                    >
                      <option value="">Select Category</option>
                      {NOTE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div> 
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Content *
                  </label>
                  <div className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-white">
                    <ReactQuill
                      theme="snow"
                      value={formData.content}
                      onChange={(value) => setFormData(prev => ({ ...prev, content: value }))}
                      modules={{
                        toolbar: [
                          ['bold', 'italic', 'underline', 'strike'],
                          [{ list: 'ordered' }, { list: 'bullet' }],
                          ['clean'],
                        ],
                      }}
                      placeholder="Write your budget notes."
                      className="min-h-[200px]"
                    />
                  </div>
                </div>

                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Tags
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.tags}
                      onChange={(e) => setFormData(prev => ({...prev, tags: e.target.value}))}
                      placeholder=""
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Date
                    </label>
                    <input
                      type="date"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({...prev, date: e.target.value}))}
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all duration-300"
                  >
                    {editingItem ? 'Update Note' : 'Save Note'}
                  </motion.button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
} 
