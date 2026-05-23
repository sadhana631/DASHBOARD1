import {Component} from 'react'
import Loader from 'react-loader-spinner'
import {Link} from 'react-router-dom'
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import LatestMatch from '../LatestMatch'
import MatchCard from '../MatchCard'

import './index.css'

const pieChartColors = ['#4caf50', '#f44336', '#ff9800']

class TeamMatches extends Component {
  state = {
    teamBannerUrl: '',
    latestMatchDetails: {},
    recentMatches: [],
    isLoading: true,
  }

  componentDidMount() {
    this.getTeamMatchesData()
  }

  getFormattedData = data => ({
    umpires: data.umpires,
    result: data.result,
    manOfTheMatch: data.man_of_the_match,
    id: data.id,
    date: data.date,
    venue: data.venue,
    competingTeam: data.competing_team,
    competingTeamLogo: data.competing_team_logo,
    firstInnings: data.first_innings,
    secondInnings: data.second_innings,
    matchStatus: data.match_status,
  })

  getTeamMatchesData = async () => {
    const {match} = this.props
    const {params} = match
    const {id} = params

    const response = await fetch(`https://apis.ccbp.in/ipl/${id}`)
    const data = await response.json()

    const updatedData = {
      teamBannerUrl: data.team_banner_url,
      latestMatchDetails: this.getFormattedData(data.latest_match_details),
      recentMatches: data.recent_matches.map(eachMatch =>
        this.getFormattedData(eachMatch),
      ),
    }

    this.setState({
      teamBannerUrl: updatedData.teamBannerUrl,
      latestMatchDetails: updatedData.latestMatchDetails,
      recentMatches: updatedData.recentMatches,
      isLoading: false,
    })
  }

  getChartData = () => {
    const {recentMatches} = this.state

    let won = 0
    let lost = 0
    let draw = 0

    recentMatches.forEach(match => {
      if (match.matchStatus === 'Won') {
        won += 1
      } else if (match.matchStatus === 'Lost') {
        lost += 1
      } else {
        draw += 1
      }
    })

    return [
      {
        name: 'Won',
        value: won,
      },
      {
        name: 'Lost',
        value: lost,
      },
      {
        name: 'Draw',
        value: draw,
      },
    ]
  }

  render() {
    const {
      teamBannerUrl,
      latestMatchDetails,
      recentMatches,
      isLoading,
    } = this.state

    const chartData = this.getChartData()

    return (
      <>
        {isLoading ? (
          <div testid="loader" className="loader-container">
            <Loader type="Oval" color="#ffffff" height={50} width={50} />
          </div>
        ) : (
          <div className="team-matches-container">
            <img
              src={teamBannerUrl}
              alt="team banner"
              className="team-banner"
            />

            <Link to="/">
              <button type="button" className="back-button">
                Back
              </button>
            </Link>

            <p className="latest-matches-heading">Latest Matches</p>

            <LatestMatch latestMatchDetails={latestMatchDetails} />

            <ul className="recent-matches-list">
              {recentMatches.map(eachMatch => (
                <MatchCard
                  key={eachMatch.id}
                  matchDetails={eachMatch}
                />
              ))}
            </ul>

            <div className="chart-container">
              <h1 className="chart-heading">Match Statistics</h1>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={pieChartColors[index]}
                      />
                    ))}
                  </Pie>

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </>
    )
  }
}

export default TeamMatches