import type React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SelectInput from '../components/SelectInput'
import TeamNavButton from '../components/TeamNavButton'
import { useUser } from '../contexts/user/UserContext'
import Nav from '../Nav'
import { USER_SEX_VALUES, type UserSex } from '../types/User'
import { alertUser } from '../utils/alerts'
import './Home.css'
import './Profile.css'

const Profile: React.FC = () => {
  const { user, updateMe: updateUser, logout } = useUser()

  const navigate = useNavigate()
  const [height, setHeight] = useState(user?.height ?? 0)
  const [name, setName] = useState(user?.name ?? '')
  const [weight, setWeight] = useState(user?.weight ?? 0)
  const [sex, setSex] = useState<string>(user?.sex ?? '')
  const [age, setAge] = useState(user?.age ?? 0)

  const [updating, setUpdating] = useState(false)

  const userSexOptions = USER_SEX_VALUES.map((sex) => ({
    value: sex,
    label: sex.charAt(0).toUpperCase() + sex.slice(1),
  }))

  const onUpdateClick = async () => {
    setUpdating(true)
    if (user?.is_staff) {
      await updateUser({
        name,
      })
      alertUser('Update Successful!')
      setUpdating(false)
      return
    }

    const loweredSex: string | UserSex = sex.toLowerCase()
    if (!(USER_SEX_VALUES as readonly string[]).includes(loweredSex)) {
      alertUser(`Sex must be either ${USER_SEX_VALUES.join(', ')}`)
      setUpdating(false)
      return
    }

    try {
      await updateUser({
        name,
        height,
        weight,
        sex: loweredSex as UserSex,
        age,
      })
      alertUser('Update Successful!')
    } catch (e) {
      alertUser('Unable to update user, please check information provided')
      console.log('Error updating user:', e)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <>
      <Nav>
        <div className="nav-button-container">
          <button onClick={() => navigate('/dashboard')}>Dashboard</button>
          <TeamNavButton />
          <button onClick={logout}>Log out</button>
        </div>
      </Nav>
      <div className="page-container">
        <div className="title-container">
          <h1 className="page-header">Profile</h1>
        </div>
        <div className="fields-container">
          {(user && (
            <>
              <div className="form-control">
                <h3 className="input-title">Name</h3>
                <input
                  className="text-input"
                  type="text"
                  placeholder="Name"
                  value={name ?? user.name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              {!user.is_staff && (
                <>
                  <div className="form-control">
                    <h3 className="input-title">Height (inches)</h3>
                    <input
                      className="text-input"
                      type="number"
                      placeholder="Height"
                      value={height ?? user.height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-control">
                    <h3 className="input-title">Weight (lbs)</h3>
                    <input
                      className="text-input"
                      type="number"
                      placeholder="Weight"
                      value={weight ?? user.weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="form-control">
                    <h3 className="input-title">Sex</h3>
                    <SelectInput
                      className="select-input"
                      options={userSexOptions}
                      value={
                        userSexOptions.find(
                          (option) => option.value == (sex ?? user.sex)
                        ) ?? null
                      }
                      onChange={(option) => setSex(option?.value ?? '')}
                      placeholder="Select team..."
                    />
                  </div>
                  <div className="form-control">
                    <h3 className="input-title">Age</h3>
                    <input
                      className="text-input"
                      type="number"
                      placeholder="Age"
                      value={age ?? user.age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      required
                    />
                  </div>
                </>
              )}
              <button className="login-button" onClick={onUpdateClick}>
                {updating ? 'Updating...' : 'Update'}
              </button>
            </>
          )) || <p>Loading...</p>}
        </div>
      </div>
    </>
  )
}

export default Profile
