import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export default function TemplatesManager({ onStatsUpdate }) {
  const [templates, setTemplates] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    category: 'general'
  });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Load templates from database
  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/whatsapp/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
        // Only update parent stats when explicitly requested (like after CRUD operations)
      } else {
        console.error('Failed to load templates:', response.statusText);
        setTemplates([]);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.content) {
      alert('Name and content are required');
      return;
    }

    try {
      setLoading(true);
      
      if (editingTemplate) {
        const response = await fetch('/api/whatsapp/templates', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData, id: editingTemplate.id })
        });

        if (response.ok) {
          const updatedTemplate = await response.json();
          setTemplates(templates.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
          resetForm();
          alert('Template updated successfully!');
          // Update parent stats without refreshing templates
          if (onStatsUpdate) {
            onStatsUpdate();
          }
        } else {
          const error = await response.json();
          alert(error.error || 'Failed to update template');
        }
      } else {
        const response = await fetch('/api/whatsapp/templates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          const newTemplate = await response.json();
          setTemplates([newTemplate, ...templates]);
          resetForm();
          alert('Template created successfully!');
          // Update parent stats without refreshing templates
          if (onStatsUpdate) {
            onStatsUpdate();
          }
        } else {
          const error = await response.json();
          alert(error.error || 'Failed to create template');
        }
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      setLoading(true);
      const response = await fetch('/api/whatsapp/templates', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (response.ok) {
        setTemplates(templates.filter(t => t.id !== id));
        alert('Template deleted successfully!');
        // Update parent stats without refreshing templates
        if (onStatsUpdate) {
          onStatsUpdate();
        }
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete template');
      }
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Failed to delete template. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const editTemplate = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      content: template.content,
      category: template.category
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      content: '',
      category: 'general'
    });
    setEditingTemplate(null);
    setShowAddModal(false);
  };

  const copyTemplateContent = (content) => {
    // Try modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(content)
        .then(() => {
          alert('Template content copied to clipboard!');
        })
        .catch((err) => {
          console.warn('Clipboard API failed, using fallback:', err);
          fallbackCopyToClipboard(content);
        });
    } else {
      // Fallback for older browsers or non-secure contexts
      fallbackCopyToClipboard(content);
    }
  };

  const fallbackCopyToClipboard = (content) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = content;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (successful) {
        alert('Template content copied to clipboard!');
      } else {
        alert('Failed to copy to clipboard. Please select and copy manually.');
      }
    } catch (err) {
      console.error('Fallback copy failed:', err);
      alert('Failed to copy to clipboard. Please select and copy manually.');
    }
  };

  const categories = [
    { value: 'all', label: 'All Templates', icon: '📋' },
    { value: 'general', label: 'General', icon: '💬' },
    { value: 'welcome', label: 'Welcome', icon: '👋' },
    { value: 'reminder', label: 'Reminder', icon: '⏰' },
    { value: 'gratitude', label: 'Thank You', icon: '🙏' },
    { value: 'followup', label: 'Follow Up', icon: '📞' },
    { value: 'promotion', label: 'Promotion', icon: '🎉' },
    { value: 'support', label: 'Support', icon: '🆘' }
  ];

  const filteredTemplates = templates.filter(t => {
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0 sm:mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Message Templates</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">Create and manage your message templates for quick access</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base active:scale-95"
          >
            <span>📝</span>
            <span className="hidden sm:inline">Add New Template</span>
            <span className="sm:hidden">Add Template</span>
          </button>
        </div>
       
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Filter by Category</label>
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {categories.map(category => (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`flex items-center space-x-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm whitespace-nowrap transition-colors active:scale-95 ${
                    selectedCategory === category.value
                      ? 'bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-200 border border-green-200 dark:border-green-600'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span className="hidden sm:inline">{category.label}</span>
                  <span className="sm:hidden">{category.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search Templates</label>
            <input
              type="text"
              placeholder="Search by name or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            />
          </div>
        </div>
      </div>

      {/* Templates List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {filteredTemplates.length} Template{filteredTemplates.length !== 1 ? 's' : ''}
          </h2>
          <button
            onClick={loadTemplates}
            disabled={loading}
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center space-x-2"
          >
            <span>🔄</span>
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Loading templates...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 dark:text-gray-500 text-2xl">📝</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No templates found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchQuery || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Get started by creating your first message template'
              }
            </p>
            {!searchQuery && selectedCategory === 'all' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Create Your First Template
              </button>
            )}
          </div>
        )}

        {/* Templates Grid */}
        {!loading && filteredTemplates.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredTemplates.map(template => (
              <div key={template.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4 border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate mb-1">
                      {template.name}
                    </h3>
                    <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      template.category === 'general' ? 'bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200' :
                      template.category === 'welcome' ? 'bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200' :
                      template.category === 'reminder' ? 'bg-orange-100 dark:bg-orange-800 text-orange-800 dark:text-orange-200' :
                      template.category === 'gratitude' ? 'bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-200' :
                      template.category === 'followup' ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-200' :
                      template.category === 'promotion' ? 'bg-pink-100 dark:bg-pink-800 text-pink-800 dark:text-pink-200' :
                      template.category === 'support' ? 'bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200' :
                      'bg-gray-100 dark:bg-gray-600 text-gray-800 dark:text-gray-200'
                    }`}>
                      {categories.find(c => c.value === template.category)?.icon} 
                      <span className="hidden sm:inline ml-1">{template.category}</span>
                    </span>
                  </div>
                </div>
                
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3 sm:mb-4 overflow-hidden" style={{
                   display: '-webkit-box',
                   WebkitLineClamp: 3,
                   WebkitBoxOrient: 'vertical'
                 }}>
                   {template.content}
                 </p>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                  <div className="flex space-x-1 sm:space-x-2">
                    <button
                      onClick={() => copyTemplateContent(template.content)}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-900/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors active:scale-95"
                      title="Copy template content"
                    >
                      📋 <span className="hidden sm:inline">Copy</span>
                    </button>
                    <button
                      onClick={() => editTemplate(template)}
                      className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 bg-gray-50 dark:bg-gray-600 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-500 transition-colors active:scale-95"
                      title="Edit template"
                    >
                      ✏️ <span className="hidden sm:inline">Edit</span>
                    </button>
                  </div>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="text-xs text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-800 transition-colors w-full sm:w-auto active:scale-95"
                    title="Delete template"
                    >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {editingTemplate ? 'Edit Template' : 'Add New Template'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Enter template name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  >
                    {categories.filter(c => c.value !== 'all').map(category => (
                      <option key={category.value} value={category.value}>
                        {category.icon} {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Message Content *
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Enter your message template..."
                />
                <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>💡 Pro Tips:</strong> Use {'{time}'}, {'{name}'}, {'{company}'}, {'{date}'} for dynamic placeholders
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    Example: "Hi {'{name}'}! Your appointment is scheduled for {'{date}'} at {'{time}'}."
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-4 pt-6 border-t border-gray-200 dark:border-gray-600">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-6 py-3 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </span>
                  ) : (
                    editingTemplate ? 'Update Template' : 'Save Template'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
