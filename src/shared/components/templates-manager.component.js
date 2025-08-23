import React, { useState, useEffect, useCallback } from 'react';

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
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Message Templates</h1>
            <p className="text-gray-600 mt-1">Create and manage your message templates for quick access</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <span>📝</span>
            <span>Add New Template</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-blue-600 text-xl">📝</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-600">Total Templates</p>
                <p className="text-2xl font-bold text-blue-900">{templates.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-green-600 text-xl">💬</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-600">General</p>
                <p className="text-2xl font-bold text-green-900">
                  {templates.filter(t => t.category === 'general').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <span className="text-purple-600 text-xl">👋</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-purple-600">Welcome</p>
                <p className="text-2xl font-bold text-purple-900">
                  {templates.filter(t => t.category === 'welcome').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <span className="text-orange-600 text-xl">⏰</span>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-orange-600">Reminders</p>
                <p className="text-2xl font-bold text-orange-900">
                  {templates.filter(t => t.category === 'reminder').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {categories.map(category => (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${
                    selectedCategory === category.value
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span>{category.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Templates</label>
            <input
              type="text"
              placeholder="Search by name or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Templates List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {filteredTemplates.length} Template{filteredTemplates.length !== 1 ? 's' : ''}
          </h2>
          <button
            onClick={loadTemplates}
            disabled={loading}
            className="text-sm text-gray-600 hover:text-gray-800 bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
          >
            <span>🔄</span>
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading templates...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-gray-400 text-2xl">📝</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-500 mb-4">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map(template => (
              <div key={template.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate mb-1">
                      {template.name}
                    </h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      template.category === 'general' ? 'bg-blue-100 text-blue-800' :
                      template.category === 'welcome' ? 'bg-green-100 text-green-800' :
                      template.category === 'reminder' ? 'bg-orange-100 text-orange-800' :
                      template.category === 'gratitude' ? 'bg-purple-100 text-purple-800' :
                      template.category === 'followup' ? 'bg-indigo-100 text-indigo-800' :
                      template.category === 'promotion' ? 'bg-pink-100 text-pink-800' :
                      template.category === 'support' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {categories.find(c => c.value === template.category)?.icon} {template.category}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mb-4 overflow-hidden" style={{
                   display: '-webkit-box',
                   WebkitLineClamp: 3,
                   WebkitBoxOrient: 'vertical'
                 }}>
                   {template.content}
                 </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => copyTemplateContent(template.content)}
                      className="text-xs text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-md hover:bg-blue-100 transition-colors"
                      title="Copy template content"
                    >
                      📋 Copy
                    </button>
                    <button
                      onClick={() => editTemplate(template)}
                      className="text-xs text-gray-600 hover:text-gray-800 bg-gray-50 px-3 py-1.5 rounded-md hover:bg-gray-100 transition-colors"
                      title="Edit template"
                    >
                      ✏️ Edit
                    </button>
                  </div>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="text-xs text-red-600 hover:text-red-800 bg-red-50 px-3 py-1.5 rounded-md hover:bg-red-100 transition-colors"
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
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                {editingTemplate ? 'Edit Template' : 'Add New Template'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter template name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message Content *
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter your message template..."
                />
                <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>💡 Pro Tips:</strong> Use {'{time}'}, {'{name}'}, {'{company}'}, {'{date}'} for dynamic placeholders
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Example: "Hi {'{name}'}! Your appointment is scheduled for {'{date}'} at {'{time}'}."
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-6 py-3 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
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
