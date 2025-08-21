import React, { useState, useEffect } from 'react';

export default function MessageTemplates({ onTemplateSelect, currentMessage = '' }) {
  const [templates, setTemplates] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    category: 'general'
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    const savedTemplates = localStorage.getItem('whatsapp-templates');
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    } else {
      // Default templates
      const defaultTemplates = [
        {
          id: 1,
          name: 'Welcome Message',
          content: 'Hello! Welcome to our service. How can we help you today?',
          category: 'welcome'
        },
        {
          id: 2,
          name: 'Appointment Reminder',
          content: 'Hi! This is a friendly reminder about your appointment tomorrow at {time}. Please confirm your attendance.',
          category: 'reminder'
        },
        {
          id: 3,
          name: 'Thank You',
          content: 'Thank you for choosing our service! We appreciate your business.',
          category: 'gratitude'
        },
        {
          id: 4,
          name: 'Follow Up',
          content: 'Hi! We wanted to follow up on your recent experience with us. How was everything?',
          category: 'followup'
        }
      ];
      setTemplates(defaultTemplates);
      localStorage.setItem('whatsapp-templates', JSON.stringify(defaultTemplates));
    }
  };

  const saveTemplate = () => {
    if (!formData.name || !formData.content) {
      alert('Please fill in all fields');
      return;
    }

    let updatedTemplates;
    if (editingTemplate) {
      updatedTemplates = templates.map(t => 
        t.id === editingTemplate.id ? { ...formData, id: t.id } : t
      );
    } else {
      const newTemplate = {
        ...formData,
        id: Date.now()
      };
      updatedTemplates = [newTemplate, ...templates];
    }

    setTemplates(updatedTemplates);
    localStorage.setItem('whatsapp-templates', JSON.stringify(updatedTemplates));
    resetForm();
  };

  const deleteTemplate = (id) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    const updatedTemplates = templates.filter(t => t.id !== id);
    setTemplates(updatedTemplates);
    localStorage.setItem('whatsapp-templates', JSON.stringify(updatedTemplates));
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

  const useTemplate = (template) => {
    onTemplateSelect(template.content);
  };

  const categories = [
    { value: 'general', label: 'General', icon: '💬' },
    { value: 'welcome', label: 'Welcome', icon: '👋' },
    { value: 'reminder', label: 'Reminder', icon: '⏰' },
    { value: 'gratitude', label: 'Thank You', icon: '🙏' },
    { value: 'followup', label: 'Follow Up', icon: '📞' },
    { value: 'promotion', label: 'Promotion', icon: '🎉' },
    { value: 'support', label: 'Support', icon: '🆘' }
  ];

  const filteredTemplates = templates.filter(t => 
    formData.category === 'all' || t.category === formData.category
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-700">Message Templates</h4>
        <button
          onClick={() => setShowAddModal(true)}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          + Add Template
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map(category => (
          <button
            key={category.value}
            onClick={() => setFormData({ ...formData, category: category.value })}
            className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
              formData.category === category.value
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>{category.icon}</span>
            <span>{category.label}</span>
          </button>
        ))}
      </div>

      {/* Templates List */}
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {filteredTemplates.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">No templates found</p>
        ) : (
          filteredTemplates.map(template => (
            <div key={template.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h5 className="text-sm font-medium text-gray-900 truncate">
                    {template.name}
                  </h5>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                    {template.content}
                  </p>
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={() => useTemplate(template)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Use
                  </button>
                  <button
                    onClick={() => editTemplate(template)}
                    className="text-xs text-gray-600 hover:text-gray-800"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTemplate(template.id)}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingTemplate ? 'Edit Template' : 'Add New Template'}
            </h3>
            
            <form onSubmit={(e) => { e.preventDefault(); saveTemplate(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter template name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.icon} {category.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message Content *
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your message template..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{time}'}, {'{name}'}, etc. for dynamic placeholders
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {editingTemplate ? 'Update' : 'Save'} Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
