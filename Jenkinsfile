pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    tools {
        nodejs 'NodeJS'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build and Test') {
            steps {
                sh '''
                    set -e
                    cd backend
                    npm ci
                    npm test -- --runInBand
                    cd ../frontend
                    npm ci
                    npm run build
                '''
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    script {
                        def scannerHome = tool 'SonarScanner'
                        sh "${scannerHome}/bin/sonar-scanner"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Docker Build') {
            steps {
                sh '''
                    set -e
                    docker build -t blog-backend:${BUILD_NUMBER} -t blog-backend:latest ./backend
                    docker build -t blog-frontend:${BUILD_NUMBER} -t blog-frontend:latest ./frontend
                    docker images
                '''
            }
        }
    }
}
