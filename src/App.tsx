import React, { useEffect, useState } from 'react'
import Loading from './components/loading'
import axios from 'axios'
import TodoList from './components/TodoList'


export default function App() {


  return (
    <div>
    <TodoList/>
    </div>
  )
}
