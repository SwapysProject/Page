
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { generateCustomers } from '../utils/dataGenerator';
import doubleTickLogo from '../assets/doubletick-logo.png';

import testUsersIcon from '../assets/test-users.svg';
import testFiltersIcon from '../assets/test-filters.svg';
import testSearchIcon from '../assets/test-search.svg';

const ITEMS_PER_PAGE = 30;

const CustomerList = () => {
  const [allCustomers, setAllCustomers] = useState([]);
  const [displayedCustomers, setDisplayedCustomers] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [showFilters, setShowFilters] = useState(false);

  const containerRef = useRef(null);
  const observer = useRef(null);

  
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const generated = generateCustomers();
      setAllCustomers(generated);
      setDisplayedCustomers(generated.slice(0, ITEMS_PER_PAGE));
      setLoading(false);
    }, 0);
  }, []);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 250);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);


  useEffect(() => {
    if (!allCustomers.length) return;

    let filteredCustomers = allCustomers;

    
    if (debouncedSearchTerm) {
      const lowerCaseSearchTerm = debouncedSearchTerm.toLowerCase();
      filteredCustomers = allCustomers.filter(customer =>
        customer.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        customer.email.toLowerCase().includes(lowerCaseSearchTerm) ||
        customer.phone.includes(lowerCaseSearchTerm)
      );
    }

  
    if (sortConfig.key) {
      filteredCustomers.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    setDisplayedCustomers(filteredCustomers.slice(0, ITEMS_PER_PAGE));
    setPage(1); 
  }, [allCustomers, debouncedSearchTerm, sortConfig]);

  const loadMoreCustomers = useCallback(() => {
    if (loading) return;

    setLoading(true);
    setTimeout(() => { 
      const startIndex = page * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;

      
      let filteredAndSorted = allCustomers;
      if (debouncedSearchTerm) {
        const lowerCaseSearchTerm = debouncedSearchTerm.toLowerCase();
        filteredAndSorted = allCustomers.filter(customer =>
          customer.name.toLowerCase().includes(lowerCaseSearchTerm) ||
          customer.email.toLowerCase().includes(lowerCaseSearchTerm) ||
          customer.phone.includes(lowerCaseSearchTerm)
        );
      }
      if (sortConfig.key) {
        filteredAndSorted.sort((a, b) => {
          const aValue = a[sortConfig.key];
          const bValue = b[sortConfig.key];
          if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
          if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
          return 0;
        });
      }

      const newCustomers = filteredAndSorted.slice(startIndex, endIndex);

      setDisplayedCustomers(prev => [...prev, ...newCustomers]);
      setPage(prev => prev + 1);
      setLoading(false);
    }, 100); 
  }, [allCustomers, page, loading, debouncedSearchTerm, sortConfig]);

  useEffect(() => {
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && displayedCustomers.length < (debouncedSearchTerm ? allCustomers.filter(c => c.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) || c.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) || c.phone.includes(debouncedSearchTerm)).length : allCustomers.length)) {
        loadMoreCustomers();
      }
    }, { threshold: 0.1 });

    if (containerRef.current) {
      observer.current.observe(containerRef.current.querySelector('tbody tr:last-child'));
    }

    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, [displayedCustomers, loading, loadMoreCustomers, debouncedSearchTerm, allCustomers]);


  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  return (
    <div className="customer-list-container">
      <header className="app-header">
        <div className="header-left">
          <img src={doubleTickLogo} alt="DoubleTick Logo" className="app-logo" />
          <span className="app-title">DoubleTick</span>
        </div>
      </header>

      <div className="customer-overview-bar">
        <div className="customer-count">
        <img src={testUsersIcon} alt="Users Icon" className="icon-small" /> {/* Add this line */}
        All Customers <span className="count-badge">{allCustomers.length}</span>
        </div>
      </div>

      <div className="controls-bar">
        <div className="search-bar">
            <input
                type="text"
                placeholder="Search Customers" 
                value={searchTerm}
                onChange={handleSearchChange}
            />
            </div>
        <div className="filters-container">
          <button className="filter-button" onClick={() => setShowFilters(!showFilters)}>
            <img src={testFiltersIcon} alt="Filters Icon" className="icon-small" /> {/* Add this line */}
            Add Filters
            </button>
          {showFilters && (
            <div className="filters-dropdown">
              <div className="filter-item">Filter 1</div>
              <div className="filter-item">Filter 2</div>
              <div className="filter-item">Filter 3</div>
              <div className="filter-item">Filter 4</div>
            </div>
          )}
        </div>
      </div>

      <div className="table-wrapper" ref={containerRef}>
        <table className="customer-table">
          <thead>
            <tr>
              <th className="checkbox-col"><input type="checkbox" /></th>
              <th onClick={() => requestSort('name')}>
                Customer {getSortIndicator('name')}
              </th>
              <th onClick={() => requestSort('score')}>
                Score {getSortIndicator('score')}
              </th>
              <th onClick={() => requestSort('email')}>
                Email {getSortIndicator('email')}
              </th>
              <th onClick={() => requestSort('lastMessageAt')}>
                Last message sent at {getSortIndicator('lastMessageAt')}
              </th>
              <th onClick={() => requestSort('addedBy')}>
                Added by {getSortIndicator('addedBy')}
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedCustomers.map((customer, index) => (
              <tr key={customer.id}>
                <td className="checkbox-col"><input type="checkbox" /></td>
                <td className="customer-info">
                  <img src={customer.avatar || avatarPlaceholder} alt="Avatar" className="customer-avatar" />
                  <div className="customer-details">
                    <div className="customer-name">{customer.name}</div>
                    <div className="customer-phone">{customer.phone}</div>
                  </div>
                </td>
                <td>{customer.score}</td>
                <td>{customer.email}</td>
                <td>{customer.lastMessageAt}</td>
                <td>{customer.addedBy}</td>
              </tr>
            ))}
            {loading && (
              <tr>
                <td colSpan="6" className="loading-row">Loading more customers...</td>
              </tr>
            )}
            {!loading && displayedCustomers.length === 0 && (
              <tr>
                <td colSpan="6" className="no-results">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerList;